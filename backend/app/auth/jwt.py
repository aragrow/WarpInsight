# backend/app/auth/jwt.py
"""
JWT Token Management
Handles creation and validation of access and refresh tokens
"""
from datetime import datetime, timedelta
from typing import Optional, Dict
from jose import JWTError, jwt
import logging

from ..config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

# Token configuration
SECRET_KEY = settings.JWT_SECRET
ALGORITHM = settings.JWT_ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES = settings.ACCESS_TOKEN_EXPIRE_MINUTES
REFRESH_TOKEN_EXPIRE_DAYS = settings.REFRESH_TOKEN_EXPIRE_DAYS


def create_access_token(data: Dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Create JWT access token
    
    Args:
        data: Payload data (should include 'sub' for user ID)
        expires_delta: Optional custom expiration time
        
    Returns:
        Encoded JWT token
    """
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({
        "exp": expire,
        "iat": datetime.utcnow(),
        "type": "access"
    })
    
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    logger.debug(f"Created access token, expires: {expire}")
    
    return encoded_jwt


def create_refresh_token(data: Dict) -> str:
    """
    Create JWT refresh token with longer expiration
    
    Args:
        data: Payload data (should include 'sub' for user ID)
        
    Returns:
        Encoded JWT token
    """
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    
    to_encode.update({
        "exp": expire,
        "iat": datetime.utcnow(),
        "type": "refresh"
    })
    
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    logger.debug(f"Created refresh token, expires: {expire}")
    
    return encoded_jwt


def verify_token(token: str, token_type: str = "access") -> Optional[Dict]:
    """
    Verify and decode JWT token
    
    Args:
        token: JWT token string
        token_type: Expected token type ('access' or 'refresh')
        
    Returns:
        Decoded payload or None if invalid
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        
        # Verify token type
        if payload.get("type") != token_type:
            logger.warning(f"Invalid token type. Expected: {token_type}, Got: {payload.get('type')}")
            return None
        
        # Check expiration (jwt.decode already checks this, but being explicit)
        exp = payload.get("exp")
        if exp and datetime.fromtimestamp(exp) < datetime.utcnow():
            logger.warning("Token has expired")
            return None
        
        return payload
        
    except JWTError as e:
        logger.warning(f"Token verification failed: {str(e)}")
        return None
    except Exception as e:
        logger.error(f"Unexpected error verifying token: {str(e)}")
        return None


def verify_access_token(token: str) -> Optional[Dict]:
    """
    Verify access token specifically
    
    Args:
        token: JWT access token
        
    Returns:
        Decoded payload or None if invalid
    """
    return verify_token(token, token_type="access")


def verify_refresh_token(token: str) -> Optional[Dict]:
    """
    Verify refresh token specifically
    
    Args:
        token: JWT refresh token
        
    Returns:
        Decoded payload or None if invalid
    """
    return verify_token(token, token_type="refresh")


def decode_token_without_verification(token: str) -> Optional[Dict]:
    """
    Decode token without verification (for debugging only)
    DO NOT use in production authentication flow
    
    Args:
        token: JWT token
        
    Returns:
        Decoded payload
    """
    try:
        payload = jwt.decode(
            token, 
            SECRET_KEY, 
            algorithms=[ALGORITHM],
            options={"verify_signature": False, "verify_exp": False}
        )
        return payload
    except Exception as e:
        logger.error(f"Error decoding token: {str(e)}")
        return None


def get_token_expiration(token: str) -> Optional[datetime]:
    """
    Get expiration time from token
    
    Args:
        token: JWT token
        
    Returns:
        Expiration datetime or None
    """
    try:
        payload = jwt.decode(
            token, 
            SECRET_KEY, 
            algorithms=[ALGORITHM],
            options={"verify_exp": False}
        )
        exp = payload.get("exp")
        if exp:
            return datetime.fromtimestamp(exp)
        return None
    except Exception:
        return None