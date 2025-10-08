# backend/app/utils/rate_limiter.py
"""
Rate Limiter
Implements rate limiting for API endpoints to prevent abuse
"""
from functools import wraps
from typing import Callable, Any
from datetime import datetime, timedelta
from collections import defaultdict
from fastapi import HTTPException, Request, status
import logging

logger = logging.getLogger(__name__)

# In-memory storage for rate limiting (use Redis in production)
_rate_limit_store = defaultdict(list)


def rate_limit(max_attempts: int, window_seconds: int):
    """
    Rate limiting decorator for FastAPI endpoints
    
    Args:
        max_attempts: Maximum number of attempts allowed
        window_seconds: Time window in seconds
        
    Example:
        @rate_limit(max_attempts=5, window_seconds=900)  # 5 attempts per 15 minutes
        async def login(request: Request, body: LoginRequest):
            ...
    """
    def decorator(func: Callable):
        @wraps(func)
        async def wrapper(*args: Any, **kwargs: Any):
            # --- START: Robust Request Object Retrieval ---
            # The previous logic could mistakenly assign a Pydantic model if it
            # was passed in as a positional arg, causing an AttributeError.
            # We now reliably search for the Request object by type in both args and kwargs.
            request = None
            
            # Check positional arguments first
            for arg in args:
                if isinstance(arg, Request):
                    request = arg
                    break
            
            # If not found, check keyword arguments (FastAPI usually passes dependencies as kwargs)
            if request is None:
                for kwarg_value in kwargs.values():
                    if isinstance(kwarg_value, Request):
                        request = kwarg_value
                        break
            # --- END: Robust Request Object Retrieval ---

            if request is None:
                # No request object found, skip rate limiting
                # This should only happen if the endpoint signature does not include Request
                logger.warning(f"No request object found for rate limiting in {func.__name__}. Skipping.")
                return await func(*args, **kwargs)
            
            # Get client identifier (IP address)
            # This line is now safe because 'request' is confirmed to be the FastAPI Request object
            client_ip = request.client.host if request.client else "unknown"
            
            # Create unique key for this endpoint and client
            key = f"{func.__name__}:{client_ip}"
            
            # Get current time
            now = datetime.utcnow()
            
            # Clean up old attempts
            cutoff_time = now - timedelta(seconds=window_seconds)
            _rate_limit_store[key] = [
                attempt_time 
                for attempt_time in _rate_limit_store[key]
                if attempt_time > cutoff_time
            ]
            
            # Check if rate limit exceeded
            if len(_rate_limit_store[key]) >= max_attempts:
                oldest_attempt = _rate_limit_store[key][0]
                retry_after = int((oldest_attempt + timedelta(seconds=window_seconds) - now).total_seconds())
                
                logger.warning(
                    f"Rate limit exceeded for {func.__name__} from {client_ip}. "
                    f"Attempts: {len(_rate_limit_store[key])}/{max_attempts}"
                )
                
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Too many requests. Please try again in {retry_after} seconds.",
                    headers={"Retry-After": str(retry_after)}
                )
            
            # Record this attempt
            _rate_limit_store[key].append(now)
            
            # Execute the endpoint function
            return await func(*args, **kwargs)
        
        return wrapper
    return decorator


def clear_rate_limit(endpoint_name: str, client_ip: str):
    """
    Clear rate limit for specific endpoint and client
    Useful for testing or manual intervention
    
    Args:
        endpoint_name: Name of the endpoint function
        client_ip: Client IP address
    """
    key = f"{endpoint_name}:{client_ip}"
    if key in _rate_limit_store:
        del _rate_limit_store[key]
        logger.info(f"Cleared rate limit for {key}")


def get_rate_limit_status(endpoint_name: str, client_ip: str, window_seconds: int) -> dict:
    """
    Get current rate limit status for a client
    
    Args:
        endpoint_name: Name of the endpoint function
        client_ip: Client IP address
        window_seconds: Time window in seconds
        
    Returns:
        Dictionary with attempt count and time until reset
    """
    key = f"{endpoint_name}:{client_ip}"
    now = datetime.utcnow()
    cutoff_time = now - timedelta(seconds=window_seconds)
    
    # Clean up old attempts
    _rate_limit_store[key] = [
        attempt_time 
        for attempt_time in _rate_limit_store[key]
        if attempt_time > cutoff_time
    ]
    
    attempts = len(_rate_limit_store[key])
    
    if attempts > 0:
        oldest_attempt = _rate_limit_store[key][0]
        reset_in = int((oldest_attempt + timedelta(seconds=window_seconds) - now).total_seconds())
    else:
        reset_in = 0
    
    return {
        "attempts": attempts,
        "reset_in_seconds": max(0, reset_in)
    }


def cleanup_old_entries():
    """
    Cleanup old rate limit entries
    Should be called periodically (e.g., every hour)
    """
    now = datetime.utcnow()
    keys_to_remove = []
    
    for key, attempts in _rate_limit_store.items():
        # Remove entries older than 1 hour
        cutoff_time = now - timedelta(hours=1)
        _rate_limit_store[key] = [
            attempt_time 
            for attempt_time in attempts
            if attempt_time > cutoff_time
        ]
        
        # Mark empty entries for removal
        if not _rate_limit_store[key]:
            keys_to_remove.append(key)
    
    # Remove empty entries
    for key in keys_to_remove:
        del _rate_limit_store[key]
    
    logger.info(f"Cleaned up {len(keys_to_remove)} old rate limit entries")
