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

INDEX_CONFIGS = [
    # Collection: users
    {"collection": "users", "key": "email", "options": {"unique": True, "name": "unique_email_idx"}},
    {"collection": "users", "key": "failedLoginAttempts", "options": {"name": "failed_login_attempts_idx"}},

    # Collection: otp_codes (TTL and compound for lookup)
    {"collection": "otp_codes", "key": "expiresAt", "options": {"expireAfterSeconds": 0, "name": "ttl_otp_expires_idx"}},
    {"collection": "otp_codes", "key": [("userId", 1), ("method", 1)], "options": {"name": "user_method_otp_idx"}},

    # Collection: two_factor_sessions (TTL and unique token)
    {"collection": "two_factor_sessions", "key": "expiresAt", "options": {"expireAfterSeconds": 0, "name": "ttl_2fa_expires_idx"}},
    {"collection": "two_factor_sessions", "key": "sessionToken", "options": {"unique": True, "name": "unique_session_token_idx"}},

    # Collection: password_reset_tokens (TTL, unique token, and user lookup)
    {"collection": "password_reset_tokens", "key": "expiresAt", "options": {"expireAfterSeconds": 0, "name": "ttl_reset_expires_idx"}},
    {"collection": "password_reset_tokens", "key": "token", "options": {"unique": True, "name": "unique_reset_token_idx"}},
    {"collection": "password_reset_tokens", "key": "userId", "options": {"name": "reset_token_user_idx"}},

    # Collection: analysis_results (user isolation, sorting, and job lookups)
    {"collection": "analysis_results", "key": "userId", "options": {"name": "analysis_result_user_idx"}},
    {"collection": "analysis_results", "key": [("userId", 1), ("timestamp", -1)], "options": {"name": "user_timestamp_result_idx"}},
    {"collection": "analysis_results", "key": "url", "options": {"name": "analysis_result_url_idx"}},
    {"collection": "analysis_results", "key": "jobId", "options": {"name": "analysis_result_jobid_idx"}},

    # Collection: analysis_jobs (user isolation, unique job ID, status lookup)
    {"collection": "analysis_jobs", "key": "userId", "options": {"name": "analysis_job_user_idx"}},
    {"collection": "analysis_jobs", "key": "jobId", "options": {"unique": True, "name": "unique_analysis_jobid_idx"}},
    {"collection": "analysis_jobs", "key": [("userId", 1), ("status", 1)], "options": {"name": "user_status_job_idx"}},

    # Collection: subscriptions (unique user, stripe customer ID lookup)
    {"collection": "subscriptions", "key": "userId", "options": {"unique": True, "name": "unique_subscription_user_idx"}},
    {"collection": "subscriptions", "key": "stripeCustomerId", "options": {"name": "stripe_customer_id_idx"}},

    # Collection: auth_events (security monitoring)
    {"collection": "auth_events", "key": [("userId", 1), ("timestamp", -1)], "options": {"name": "user_timestamp_auth_event_idx"}},
    {"collection": "auth_events", "key": "eventType", "options": {"name": "auth_event_type_idx"}},
]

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
    Create database indexes for optimal performance and data integrity.

    NOTE: MongoDB's create_index is idempotent. We iterate over a structured 
    configuration list, logging any errors but continuing the process to ensure 
    all possible indexes are created.
    """
    db = get_database()
    
    logger.info("Starting database index verification and creation...")

    # Iterate over the structured configuration list
    for config in INDEX_CONFIGS:
        collection_name = config["collection"]
        key = config["key"]
        options = config["options"]
        index_name = options.get("name", str(key)) # Use provided name or generate default

        # Use getattr to dynamically access the collection object
        collection = getattr(db, collection_name, None)
        
        if collection is None:
            logger.critical(f"Collection '{collection_name}' not found in database instance. Skipping index creation.")
            continue

        try:
            # The core idempotent index creation call
            await collection.create_index(key, **options)
            logger.info(f"Created/verified index '{index_name}' on collection '{collection_name}'")
        except Exception as e:
            # Isolate failure of one index to ensure subsequent indexes are created
            if "already exists" not in str(e):
                logger.warning(str(e))
            
    logger.info("All database index creation process completed.")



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