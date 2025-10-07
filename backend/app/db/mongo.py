# backend/app/db/mongo.py
"""
MongoDB Connection and Database Management
"""
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from typing import Optional
import logging

from ..config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

# Global database client
_client: Optional[AsyncIOMotorClient] = None
_database: Optional[AsyncIOMotorDatabase] = None


async def connect_to_mongo():
    """
    Connect to MongoDB
    Should be called on application startup
    """
    global _client, _database
    
    try:
        logger.info(f"Connecting to MongoDB: {settings.MONGODB_URI}")
        
        _client = AsyncIOMotorClient(
            settings.MONGODB_URI,
            maxPoolSize=50,
            minPoolSize=10,
            serverSelectionTimeoutMS=5000
        )
        
        _database = _client[settings.MONGODB_DB_NAME]
        
        # Test connection
        await _client.server_info()
        
        logger.info(f"Successfully connected to MongoDB database: {settings.MONGODB_DB_NAME}")
        
        # Create indexes
        await create_indexes()
        
    except Exception as e:
        logger.error(f"Failed to connect to MongoDB: {str(e)}")
        raise


async def close_mongo_connection():
    """
    Close MongoDB connection
    Should be called on application shutdown
    """
    global _client
    
    if _client:
        _client.close()
        logger.info("MongoDB connection closed")


def get_database() -> AsyncIOMotorDatabase:
    """
    Get database instance
    
    Returns:
        AsyncIOMotorDatabase instance
        
    Raises:
        RuntimeError: If database is not connected
    """
    if _database is None:
        raise RuntimeError("Database is not connected. Call connect_to_mongo() first.")
    
    return _database


async def create_indexes():
    """
    Create database indexes for optimal performance
    """
    db = get_database()
    
    try:
        # Users collection indexes
        await db.users.create_index("email", unique=True)
        await db.users.create_index("failedLoginAttempts")
        logger.info("Created indexes on 'users' collection")
        
        # OTP codes - TTL index for automatic cleanup
        await db.otp_codes.create_index(
            "expiresAt",
            expireAfterSeconds=0  # Delete when expiresAt is reached
        )
        await db.otp_codes.create_index([("userId", 1), ("method", 1)])
        logger.info("Created indexes on 'otp_codes' collection")
        
        # 2FA sessions - TTL index
        await db.two_factor_sessions.create_index(
            "expiresAt",
            expireAfterSeconds=0
        )
        await db.two_factor_sessions.create_index("sessionToken", unique=True)
        logger.info("Created indexes on 'two_factor_sessions' collection")
        
        # Password reset tokens - TTL index
        await db.password_reset_tokens.create_index(
            "expiresAt",
            expireAfterSeconds=0
        )
        await db.password_reset_tokens.create_index("token", unique=True)
        await db.password_reset_tokens.create_index("userId")
        logger.info("Created indexes on 'password_reset_tokens' collection")
        
        # Analysis results - user isolation and queries
        await db.analysis_results.create_index("userId")
        await db.analysis_results.create_index([("userId", 1), ("timestamp", -1)])
        await db.analysis_results.create_index("url")
        await db.analysis_results.create_index("jobId")
        logger.info("Created indexes on 'analysis_results' collection")
        
        # Analysis jobs
        await db.analysis_jobs.create_index("userId")
        await db.analysis_jobs.create_index("jobId", unique=True)
        await db.analysis_jobs.create_index([("userId", 1), ("status", 1)])
        logger.info("Created indexes on 'analysis_jobs' collection")
        
        # Subscriptions
        await db.subscriptions.create_index("userId", unique=True)
        await db.subscriptions.create_index("stripeCustomerId")
        logger.info("Created indexes on 'subscriptions' collection")
        
        # Auth events - for security monitoring
        await db.auth_events.create_index([("userId", 1), ("timestamp", -1)])
        await db.auth_events.create_index("eventType")
        logger.info("Created indexes on 'auth_events' collection")
        
        logger.info("All database indexes created successfully")
        
    except Exception as e:
        logger.error(f"Error creating indexes: {str(e)}")
        # Don't raise - indexes are not critical for basic functionality


async def check_database_health() -> bool:
    """
    Check database connection health
    
    Returns:
        True if database is healthy
    """
    try:
        if _client is None:
            return False
        
        await _client.server_info()
        return True
        
    except Exception as e:
        logger.error(f"Database health check failed: {str(e)}")
        return False