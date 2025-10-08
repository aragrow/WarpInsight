"""
Authentication Service
Handles user authentication, 2FA sessions, device tokens, and security events
"""
from datetime import datetime, timedelta
from typing import Optional, Dict, List
import secrets
import hashlib
from bson import ObjectId

from ..db.mongo import get_database
from ..auth.password_utils import hash_password
from .email_service import EmailService
from .otp_service import OTPService
import logging

logger = logging.getLogger(__name__)


class AuthService:
    def __init__(self):
        # Initialize other services (which now also have lazy DB access)
        self.email_service = EmailService()
        self.otp_service = OTPService()
        
        # REMOVED: self.db = get_database()
        # The database connection will now be accessed inside the async methods.

    # ========================================================================
    # Failed Login Attempts & Account Lockout
    # ========================================================================

    async def increment_failed_attempts(self, user_id: ObjectId) -> None:
        """Increment failed login attempts counter"""
        db = get_database() # Access database instance here
        await db.users.update_one(
            {"_id": user_id},
            {
                "$inc": {"failedLoginAttempts": 1},
                "$set": {"lastFailedLogin": datetime.utcnow()}
            }
        )

    async def reset_failed_attempts(self, user_id: ObjectId) -> None:
        """Reset failed login attempts counter"""
        db = get_database() # Access database instance here
        await db.users.update_one(
            {"_id": user_id},
            {
                "$set": {
                    "failedLoginAttempts": 0,
                    "lastFailedLogin": None
                }
            }
        )

    async def is_account_locked(self, user_id: ObjectId) -> bool:
        """Check if account is locked due to failed attempts"""
        db = get_database() # Access database instance here
        user = await db.users.find_one({"_id": user_id})
        
        if not user:
            return False

        failed_attempts = user.get("failedLoginAttempts", 0)
        last_failed = user.get("lastFailedLogin")

        # Lock after 5 failed attempts
        if failed_attempts >= 5:
            if last_failed:
                # Unlock after 15 minutes
                lockout_time = timedelta(minutes=15)
                if datetime.utcnow() - last_failed < lockout_time:
                    return True
                else:
                    # Lockout period expired, reset counter
                    await self.reset_failed_attempts(user_id)
                    return False
            return True

        return False

    # ========================================================================
    # 2FA Session Management
    # ========================================================================

    async def create_2fa_session(
        self, 
        user_id: str, 
        remember_device: bool = False
    ) -> str:
        """
        Create temporary session token for 2FA flow
        Returns session token that's valid for 10 minutes
        """
        db = get_database() # Access database instance here
        session_token = secrets.token_urlsafe(32)
        session_data = {
            "sessionToken": session_token,
            "userId": ObjectId(user_id),
            "rememberDevice": remember_device,
            "createdAt": datetime.utcnow(),
            "expiresAt": datetime.utcnow() + timedelta(minutes=10)
        }

        await db.two_factor_sessions.insert_one(session_data)
        logger.info(f"Created 2FA session for user: {user_id}")

        return session_token

    async def validate_2fa_session(self, session_token: str) -> Optional[Dict]:
        """Validate 2FA session token"""
        db = get_database() # Access database instance here
        session = await db.two_factor_sessions.find_one({
            "sessionToken": session_token,
            "expiresAt": {"$gt": datetime.utcnow()}
        })

        if session:
            return {
                "user_id": session["userId"],
                "remember_device": session.get("rememberDevice", False)
            }

        return None

    async def invalidate_2fa_session(self, session_token: str) -> None:
        """Invalidate 2FA session after successful verification"""
        db = get_database() # Access database instance here
        await db.two_factor_sessions.delete_one({
            "sessionToken": session_token
        })

    # ========================================================================
    # Contact Info Masking (No DB needed)
    # ========================================================================

    async def get_masked_contact_info(self, user: Dict, method: str) -> str:
        """Get masked contact information for display"""
        if method == 'email':
            email = user.get('email', '')
            if '@' in email:
                local, domain = email.split('@', 1)
                if len(local) > 2:
                    masked_local = local[0] + '•' * (len(local) - 2) + local[-1]
                else:
                    masked_local = '•' * len(local)
                return f"{masked_local}@{domain}"
            return email

        elif method == 'sms':
            phone = user.get('phone', '')
            if len(phone) > 4:
                # Format: +1 (•••) 555-1234
                return f"+1 (•••) {phone[-7:-4]}-{phone[-4:]}"
            return phone

        return ''

    # ========================================================================
    # OTP Code Sending (Relies on otp_service, no direct DB)
    # ========================================================================

    async def send_otp_code(self, user: Dict, method: str) -> None:
        """Send OTP code via email or SMS"""
        user_id = str(user['_id'])

        if method == 'email':
            # otp_service handles its own DB connection
            code = await self.otp_service.generate_otp(user_id, method) 
            await self.email_service.send_2fa_code_email(
                email=user['email'],
                name=user.get('name', ''),
                code=code
            )
            logger.info(f"Sent email OTP to user: {user_id}")

        elif method == 'sms':
            # otp_service handles its own DB connection
            code = await self.otp_service.generate_otp(user_id, method) 
            # SMS sending would be implemented here
            # await self.sms_service.send_2fa_code(user['phone'], code)
            logger.info(f"Sent SMS OTP to user: {user_id}")

    # ========================================================================
    # Backup Codes
    # ========================================================================

    async def verify_backup_code(self, user_id: ObjectId, code: str) -> bool:
        """Verify and consume backup code"""
        db = get_database() # Access database instance here
        user = await db.users.find_one({"_id": user_id})
        
        if not user:
            return False

        backup_codes = user.get('backupCodes', [])
        code_hash = hashlib.sha256(code.encode()).hexdigest()

        if code_hash in backup_codes:
            # Remove used backup code
            await db.users.update_one(
                {"_id": user_id},
                {"$pull": {"backupCodes": code_hash}}
            )
            logger.info(f"Backup code used for user: {user_id}")
            return True

        return False

    # ========================================================================
    # Device Token Management (Remember Me)
    # ========================================================================

    async def create_device_token(self, user_id: ObjectId) -> str:
        """Create a remember-device token"""
        db = get_database() # Access database instance here
        device_token = secrets.token_urlsafe(32)
        device_data = {
            "deviceId": secrets.token_urlsafe(16),
            "deviceName": "Web Browser",  # Could be enhanced with user-agent parsing
            "token": hashlib.sha256(device_token.encode()).hexdigest(),
            "createdAt": datetime.utcnow(),
            "lastUsed": datetime.utcnow()
        }

        await db.users.update_one(
            {"_id": user_id},
            {"$push": {"rememberDevices": device_data}}
        )

        logger.info(f"Created device token for user: {user_id}")
        return device_token

    # ========================================================================
    # Password Reset
    # ========================================================================

    async def create_password_reset_token(self, user_id: ObjectId) -> str:
        """Create password reset token"""
        db = get_database() # Access database instance here
        reset_token = secrets.token_urlsafe(32)
        reset_data = {
            "token": reset_token,
            "userId": user_id,
            "createdAt": datetime.utcnow(),
            "expiresAt": datetime.utcnow() + timedelta(hours=1)
        }

        await db.password_reset_tokens.insert_one(reset_data)
        logger.info(f"Created password reset token for user: {user_id}")

        return reset_token

    async def validate_password_reset_token(self, token: str) -> Optional[ObjectId]:
        """Validate password reset token"""
        db = get_database() # Access database instance here
        reset_doc = await db.password_reset_tokens.find_one({
            "token": token,
            "expiresAt": {"$gt": datetime.utcnow()}
        })

        if reset_doc:
            return reset_doc["userId"]

        return None

    async def invalidate_password_reset_token(self, token: str) -> None:
        """Invalidate password reset token after use"""
        db = get_database() # Access database instance here
        await db.password_reset_tokens.delete_one({"token": token})

    async def update_password(self, user_id: ObjectId, new_password: str) -> None:
        """Update user password"""
        db = get_database() # Access database instance here
        password_hash = hash_password(new_password)
        
        await db.users.update_one(
            {"_id": user_id},
            {
                "$set": {
                    "passwordHash": password_hash,
                    "passwordUpdatedAt": datetime.utcnow()
                }
            }
        )

        logger.info(f"Password updated for user: {user_id}")

    # ========================================================================
    # Token Refresh (No direct DB needed, relies on JWT)
    # ========================================================================

    async def refresh_access_token(self, refresh_token: str) -> Optional[Dict[str, str]]:
        """
        Refresh access token using refresh token
        This is a placeholder - actual implementation would verify JWT
        """
        from ..auth.jwt import (
            verify_refresh_token, 
            create_access_token, 
            create_refresh_token
        )

        try:
            payload = verify_refresh_token(refresh_token)
            user_id = payload.get('sub')

            if not user_id:
                return None

            # Create new tokens
            new_access_token = create_access_token(
                data={"sub": user_id}
            )
            new_refresh_token = create_refresh_token(
                data={"sub": user_id}
            )

            return {
                "access_token": new_access_token,
                "refresh_token": new_refresh_token
            }

        except Exception as e:
            logger.error(f"Token refresh error: {str(e)}")
            return None

    # ========================================================================
    # Audit Logging
    # ========================================================================

    async def log_auth_event(
        self, 
        user_id: ObjectId, 
        event_type: str, 
        method: str,
        metadata: Dict = None
    ) -> None:
        """Log authentication events for security monitoring"""
        db = get_database() # Access database instance here
        event = {
            "userId": user_id,
            "eventType": event_type,
            "method": method,
            "timestamp": datetime.utcnow(),
            "metadata": metadata or {}
        }

        await db.auth_events.insert_one(event)
        logger.info(f"Auth event logged: {event_type} for user: {user_id}")
