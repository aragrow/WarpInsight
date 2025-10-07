# backend/app/auth/password_utils.py
"""
Password Utilities
Handles password hashing and verification using bcrypt
"""
from passlib.context import CryptContext
import logging

logger = logging.getLogger(__name__)

# Create password context with bcrypt
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
    bcrypt__rounds=12  # Cost factor of 12 (good balance of security and performance)
)


def hash_password(password: str) -> str:
    """
    Hash a password using bcrypt
    
    Args:
        password: Plain text password
        
    Returns:
        Hashed password string
    """
    hashed = pwd_context.hash(password)
    logger.debug("Password hashed successfully")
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
        logger.error(f"Password verification error: {str(e)}")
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