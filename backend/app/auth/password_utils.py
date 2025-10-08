# backend/app/auth/password_utils.py
"""
Password Utilities
Handles password hashing and verification using bcrypt
"""
import logging
import warnings

# --- WARNING SUPPRESSION FIX ---
# This specific warning is non-fatal but noisy, caused by a version mismatch
# between passlib and bcrypt in newer Python environments.
try:
    warnings.filterwarnings(
        "ignore", 
        category=UserWarning, 
        message=".*error reading bcrypt version.*",
        module="passlib.handlers.bcrypt"
    )
except Exception:
    # Fail silently if warning filtering setup fails for some reason
    pass

# Now import CryptContext after setting the filter
from passlib.context import CryptContext

logger = logging.getLogger(__name__)

# Create password context with bcrypt
pwd_context = CryptContext(
    schemes=["argon2", "bcrypt"],
    deprecated="auto"
)

def hash_password(password: str) -> str:
    """
    Hash a password using bcrypt
    
    Args:
        password: Plain text password
        
    Returns:
        Hashed password string
    """

    try:
        hashed = pwd_context.hash(password)
        logger.debug("Password hashed successfully")
    except Exception as e:
        logger.error(f"Password hashing error: {str(e)}", exc_info=True)
        # Re-raise the exception for the API endpoint to handle
        raise
    
    return hashed


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a password against its hash
    
    Args:
        plain_password: Plain text password from user
        hashed_password: Stored password hash
        
    Returns:
        True if password matches, False otherwise
    """
    try:
            
        is_valid = pwd_context.verify(plain_password, hashed_password)
        
        if is_valid:
            logger.debug("Password verification successful")
        else:
            logger.debug("Password verification failed")
            
        return is_valid
        
    except Exception as e:
        logger.error(f"Password verification error: {str(e)}", exc_info=True)
        return False


def get_password_hash(password: str) -> str:
    """
    Alias for hash_password (for compatibility)
    
    Args:
        password: Plain text password
        
    Returns:
        Hashed password string
    """
    return hash_password(password)
