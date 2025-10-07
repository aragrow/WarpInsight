# backend/app/services/otp_service.py
"""
OTP Service
Handles Email and SMS One-Time Password generation and verification
"""
import secrets
import hashlib
from datetime import datetime, timedelta
from typing import Optional
from bson import ObjectId
import logging

from ..db.mongo import get_database

logger = logging.getLogger(__name__)


class OTPService:
    def __init__(self):
        self.db = get_database()
        self.code_length = 6
        self.expiry_minutes = 5
        self.max_attempts = 5

    def _generate_numeric_code(self) -> str:
        """Generate a random 6-digit numeric code"""
        return ''.join([str(secrets.randbelow(10)) for _ in range(self.code_length)])

    def _hash_code(self, code: str) -> str:
        """Hash OTP code for secure storage"""
        return hashlib.sha256(code.encode()).hexdigest()

    async def generate_otp(
        self, 
        user_id: str, 
        method: str  # 'email' or 'sms'
    ) -> str:
        """
        Generate and store OTP code
        
        Args:
            user_id: User ID
            method: Delivery method ('email' or 'sms')
            
        Returns:
            Plain text OTP code (to be sent to user)
        """
        code = self._generate_numeric_code()
        code_hash = self._hash_code(code)

        otp_data = {
            "userId": ObjectId(user_id),
            "codeHash": code_hash,
            "method": method,
            "attempts": 0,
            "createdAt": datetime.utcnow(),
            "expiresAt": datetime.utcnow() + timedelta(minutes=self.expiry_minutes)
        }

        # Invalidate any existing OTP codes for this user and method
        await self.db.otp_codes.delete_many({
            "userId": ObjectId(user_id),
            "method": method
        })

        # Store new OTP
        await self.db.otp_codes.insert_one(otp_data)
        
        logger.info(f"Generated OTP for user: {user_id}, method: {method}")
        
        return code

    async def verify_otp(
        self, 
        user_id: ObjectId, 
        code: str, 
        method: str
    ) -> bool:
        """
        Verify OTP code
        
        Args:
            user_id: User ID
            code: OTP code from user
            method: Delivery method
            
        Returns:
            True if code is valid
        """
        code_hash = self._hash_code(code)

        # Find OTP record
        otp_doc = await self.db.otp_codes.find_one({
            "userId": user_id,
            "method": method,
            "expiresAt": {"$gt": datetime.utcnow()}
        })

        if not otp_doc:
            logger.warning(f"No valid OTP found for user: {user_id}")
            return False

        # Check attempt limit
        if otp_doc['attempts'] >= self.max_attempts:
            logger.warning(f"OTP max attempts exceeded for user: {user_id}")
            await self.db.otp_codes.delete_one({"_id": otp_doc['_id']})
            return False

        # Increment attempts
        await self.db.otp_codes.update_one(
            {"_id": otp_doc['_id']},
            {"$inc": {"attempts": 1}}
        )

        # Verify code
        if otp_doc['codeHash'] == code_hash:
            # Code is valid - delete it (one-time use)
            await self.db.otp_codes.delete_one({"_id": otp_doc['_id']})
            logger.info(f"OTP verified successfully for user: {user_id}")
            return True
        else:
            logger.warning(f"Invalid OTP attempt for user: {user_id}")
            return False

    async def cleanup_expired_codes(self) -> int:
        """
        Clean up expired OTP codes (should be run periodically)
        
        Returns:
            Number of codes deleted
        """
        result = await self.db.otp_codes.delete_many({
            "expiresAt": {"$lt": datetime.utcnow()}
        })
        
        deleted_count = result.deleted_count
        if deleted_count > 0:
            logger.info(f"Cleaned up {deleted_count} expired OTP codes")
            
        return deleted_count