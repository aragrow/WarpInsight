# backend/app/routes/auth.py
"""
Authentication Routes
Handles login, 2FA, password reset, and session management
"""
from fastapi import APIRouter, HTTPException, Depends, status, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict
from datetime import datetime, timedelta
import logging

from ..services.auth_service import AuthService
from ..services.totp_service import TOTPService
from ..services.otp_service import OTPService
from ..services.email_service import EmailService
from ..auth.jwt import create_access_token, create_refresh_token
from ..auth.password_utils import verify_password, hash_password
from ..utils.rate_limiter import rate_limit
from ..db.mongo import get_database

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1/auth", tags=["authentication"])

# Initialize services
auth_service = AuthService()
totp_service = TOTPService()
otp_service = OTPService()
email_service = EmailService()


# ============================================================================
# REQUEST/RESPONSE MODELS
# ============================================================================

class LoginRequest(BaseModel):
    email: EmailStr
    # ADDED max_length=64 to prevent bcrypt 72-byte error
    password: str = Field(..., min_length=8, max_length=64) 
    rememberDevice: bool = False


class LoginResponse(BaseModel):
    requires2FA: bool
    sessionToken: Optional[str] = None
    methods: Optional[List[str]] = None
    contactInfo: Optional[str] = None
    token: Optional[str] = None
    refreshToken: Optional[str] = None
    user: Optional[dict] = None

# --- NEW REGISTRATION MODELS ---
class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    # ADDED max_length=64 to prevent bcrypt 72-byte error
    password: str = Field(..., min_length=8, max_length=64)


class RegisterResponse(BaseModel):
    success: bool
    user: Dict # User data (id, name, email)
    token: str
    refreshToken: str
# ---------------------------------


class TwoFactorChallengeRequest(BaseModel):
    sessionToken: str
    method: str = Field(..., pattern="^(email|sms|totp)$")


class TwoFactorChallengeResponse(BaseModel):
    success: bool
    contactInfo: str
    expiresIn: int  # seconds


class TwoFactorVerifyRequest(BaseModel):
    sessionToken: str
    code: str = Field(..., min_length=6, max_length=6)
    method: str
    rememberDevice: bool = False


class TwoFactorVerifyResponse(BaseModel):
    success: bool
    token: str
    refreshToken: str
    user: dict


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    # ADDED max_length=64 to prevent bcrypt 72-byte error
    newPassword: str = Field(..., min_length=8, max_length=64)


class RefreshTokenRequest(BaseModel):
    refreshToken: str


# ============================================================================
# ENDPOINTS
# ============================================================================

# --- NEW REGISTER ENDPOINT ---
@router.post("/register", response_model=RegisterResponse, status_code=status.HTTP_201_CREATED)
@rate_limit(max_attempts=5, window_seconds=3600)  # 5 attempts per hour
async def register(request: Request, user_data: RegisterRequest):
    """
    Register a new user account
    
    Returns user data and authentication tokens
    """
    try:
        # Get database instance
        db = get_database()
        
        # Check if email already exists
        existing_user = await db.users.find_one({"email": user_data.email.lower()})
        if existing_user:
            logger.warning(f"Registration attempt with existing email: {user_data.email}")
            # Use HTTP_409_CONFLICT as expected by robust frontend error handling
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, 
                detail="Email already registered. Please login or use a different email."
            )
        
        # Hash password
        # Pydantic validation now ensures user_data.password is <= 64 characters.
        hashed_password = hash_password(user_data.password)
        
        # Create user document
        user_doc = {
            "name": user_data.name.strip(),
            "email": user_data.email.lower(),
            "passwordHash": hashed_password, # Renamed to align with `login` endpoint's check
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
            "isActive": True,
            "emailVerified": False, 
            "mfaMethods": [], 
            "failedLoginAttempts": 0,
            "roles": ["user"] 
        }
        
        # Insert into database
        result = await db.users.insert_one(user_doc)
        user_id = result.inserted_id
        
        logger.info(f"New user registered: {user_id} - {user_data.email}")
        
        # Create access and refresh tokens
        access_token = create_access_token(
            data={"sub": str(user_id), "email": user_data.email}
        )
        refresh_token = create_refresh_token(
            data={"sub": str(user_id)}
        )
        
        # Log registration event
        await auth_service.log_auth_event(
            user_id=user_id,
            event_type="user_registered",
            method="email_password"
        )
        
        # Send welcome email (optional)
        try:
            await email_service.send_welcome_email(user_data.email, user_data.name)
        except Exception as e:
            logger.warning(f"Failed to send welcome email: {str(e)}")
            
        return RegisterResponse(
            success=True,
            user={
                "id": str(user_id),
                "name": user_data.name,
                "email": user_data.email,
                "emailVerified": False
            },
            token=access_token,
            refreshToken=refresh_token
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Registration error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during registration. Please try again."
        )
# -----------------------------

@router.post("/login", response_model=LoginResponse)
@rate_limit(max_attempts=5, window_seconds=900)  # 5 attempts per 15 minutes
async def login(request: Request, user_data: LoginRequest):
    """
    Authenticate user with email and password
    Returns session token if 2FA enabled, or access token if not
    """
    try:
        db = get_database()
        users_collection = db.users
        
        # Find user by email
        user = await users_collection.find_one({"email": user_data.email.lower()})
        
        if not user:
            # Generic error to prevent email enumeration
            logger.warning(f"Login attempt for non-existent email: {user_data.email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password. Please try again."
            )
        
        # Verify password
        if not verify_password(user_data.password, user.get("passwordHash")):
            logger.warning(f"Failed login attempt for user: {user['_id']}")
            
            # Increment failed attempts
            await auth_service.increment_failed_attempts(user['_id'])
            
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password. Please try again."
            )
        
        # Check if account is locked
        if await auth_service.is_account_locked(user['_id']):
            logger.warning(f"Login attempt on locked account: {user['_id']}")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account locked due to too many failed attempts. Please try again in 15 minutes or reset your password."
            )
        
        # Reset failed attempts on successful password verification
        await auth_service.reset_failed_attempts(user['_id'])
        
        # Check if 2FA is enabled
        mfa_methods = user.get("mfaMethods", [])
        
        if mfa_methods:
            # 2FA is enabled - create temporary session token
            session_token = await auth_service.create_2fa_session(
                user_id=str(user['_id']),
                remember_device=user_data.rememberDevice
            )
            
            # Get contact info for default method
            default_method = mfa_methods[0]
            contact_info = await auth_service.get_masked_contact_info(user, default_method)
            
            # If default method is email/sms, send OTP immediately
            if default_method in ['email', 'sms']:
                await auth_service.send_otp_code(user, default_method)
            
            logger.info(f"2FA required for user: {user['_id']}, methods: {mfa_methods}")
            
            return LoginResponse(
                requires2FA=True,
                sessionToken=session_token,
                methods=mfa_methods,
                contactInfo=contact_info
            )
        else:
            # No 2FA - issue access token directly
            access_token = create_access_token(
                data={"sub": str(user['_id']), "email": user['email']}
            )
            refresh_token = create_refresh_token(
                data={"sub": str(user['_id'])}
            )
            
            # Handle remember device
            if user_data.rememberDevice:
                await auth_service.create_device_token(user['_id'])
            
            # Log successful login
            await auth_service.log_auth_event(
                user_id=user['_id'],
                event_type="login_success",
                method="password"
            )
            
            logger.info(f"Successful login for user: {user['_id']}")
            
            return LoginResponse(
                requires2FA=False,
                token=access_token,
                refreshToken=refresh_token,
                user={
                    "id": str(user['_id']),
                    "email": user['email'],
                    "name": user.get('name', '')
                }
            )
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during login. Please try again."
        )


@router.post("/2fa/challenge", response_model=TwoFactorChallengeResponse)
@rate_limit(max_attempts=10, window_seconds=3600)  # 10 attempts per hour
async def request_2fa_challenge(request: TwoFactorChallengeRequest):
    """
    Request a new 2FA challenge (for email/SMS OTP)
    TOTP doesn't need this endpoint as codes are generated on device
    """
    try:
        # Validate session token
        session_data = await auth_service.validate_2fa_session(request.sessionToken)
        
        if not session_data:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired session token."
            )
        
        user_id = session_data['user_id']
        db = get_database()
        user = await db.users.find_one({"_id": user_id})
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found."
            )
        
        # Verify method is enabled for user
        if request.method not in user.get('mfaMethods', []):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This 2FA method is not enabled for your account."
            )
        
        # Send OTP code
        if request.method in ['email', 'sms']:
            await auth_service.send_otp_code(user, request.method)
            contact_info = await auth_service.get_masked_contact_info(user, request.method)
            
            logger.info(f"2FA challenge sent to user: {user_id}, method: {request.method}")
            
            return TwoFactorChallengeResponse(
                success=True,
                contactInfo=contact_info,
                expiresIn=300  # 5 minutes
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Challenge not needed for TOTP method."
            )
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"2FA challenge error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred. Please try again."
        )


@router.post("/2fa/verify", response_model=TwoFactorVerifyResponse)
@rate_limit(max_attempts=5, window_seconds=900)  # 5 attempts per 15 minutes
async def verify_2fa(request: TwoFactorVerifyRequest):
    """
    Verify 2FA code and issue access token
    """
    try:
        # Validate session token
        session_data = await auth_service.validate_2fa_session(request.sessionToken)
        
        if not session_data:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired session token."
            )
        
        user_id = session_data['user_id']
        db = get_database()
        user = await db.users.find_one({"_id": user_id})
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found."
            )
        
        # Verify code based on method
        is_valid = False
        
        if request.method == 'totp':
            is_valid = await totp_service.verify_totp(
                user.get('totpSecret'),
                request.code
            )
        elif request.method in ['email', 'sms']:
            is_valid = await otp_service.verify_otp(
                user_id=user_id,
                code=request.code,
                method=request.method
            )
        elif request.method == 'backup':
            is_valid = await auth_service.verify_backup_code(
                user_id=user_id,
                code=request.code
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid 2FA method."
            )
        
        if not is_valid:
            logger.warning(f"Failed 2FA verification for user: {user_id}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Verification code incorrect. Please try again."
            )
        
        # Code is valid - issue tokens
        access_token = create_access_token(
            data={"sub": str(user['_id']), "email": user['email']}
        )
        refresh_token = create_refresh_token(
            data={"sub": str(user['_id'])}
        )
        
        # Handle remember device
        if request.rememberDevice:
            await auth_service.create_device_token(user['_id'])
        
        # Invalidate 2FA session
        await auth_service.invalidate_2fa_session(request.sessionToken)
        
        # Log successful 2FA
        await auth_service.log_auth_event(
            user_id=user['_id'],
            event_type="2fa_success",
            method=request.method
        )
        
        logger.info(f"Successful 2FA verification for user: {user_id}")
        
        return TwoFactorVerifyResponse(
            success=True,
            token=access_token,
            refreshToken=refresh_token,
            user={
                "id": str(user['_id']),
                "email": user['email'],
                "name": user.get('name', '')
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"2FA verification error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred. Please try again."
        )


@router.post("/forgot-password")
@rate_limit(max_attempts=3, window_seconds=3600)  # 3 attempts per hour
async def forgot_password(request: ForgotPasswordRequest):
    """
    Request password reset link
    """
    try:
        db = get_database()
        user = await db.users.find_one({"email": request.email.lower()})
        
        # Always return success to prevent email enumeration
        if user:
            # Generate reset token
            reset_token = await auth_service.create_password_reset_token(user['_id'])
            
            # Send reset email
            await email_service.send_password_reset_email(
                email=user['email'],
                name=user.get('name', ''),
                reset_token=reset_token
            )
            
            logger.info(f"Password reset requested for user: {user['_id']}")
        else:
            logger.info(f"Password reset requested for non-existent email: {request.email}")
        
        return {
            "success": True,
            "message": "If an account exists with this email, you will receive password reset instructions."
        }
        
    except Exception as e:
        logger.error(f"Forgot password error: {str(e)}", exc_info=True)
        # Still return success to prevent enumeration
        return {
            "success": True,
            "message": "If an account exists with this email, you will receive password reset instructions."
        }


@router.post("/reset-password")
async def reset_password(request: ResetPasswordRequest):
    """
    Reset password with token
    """
    try:
        # Validate reset token
        user_id = await auth_service.validate_password_reset_token(request.token)
        
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired reset token."
            )
        
        # Update password
        await auth_service.update_password(user_id, request.newPassword)
        
        # Invalidate reset token
        await auth_service.invalidate_password_reset_token(request.token)
        
        # Log password change
        await auth_service.log_auth_event(
            user_id=user_id,
            event_type="password_reset",
            method="reset_link"
        )
        
        logger.info(f"Password reset completed for user: {user_id}")
        
        return {
            "success": True,
            "message": "Password successfully reset. You can now log in with your new password."
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Reset password error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred. Please try again."
        )


@router.post("/refresh")
async def refresh_token(request: RefreshTokenRequest):
    """
    Refresh access token using refresh token
    """
    try:
        # Validate and decode refresh token
        new_tokens = await auth_service.refresh_access_token(request.refreshToken)
        
        if not new_tokens:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired refresh token."
            )
        
        return {
            "success": True,
            "token": new_tokens['access_token'],
            "refreshToken": new_tokens['refresh_token']
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Token refresh error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred. Please try again."
        )


@router.post("/logout")
async def logout():
    """
    Logout user (client should clear tokens)
    """
    # In a stateless JWT setup, logout is primarily client-side
    # But we can invalidate refresh tokens if stored server-side
    
    return {
        "success": True,
        "message": "Logged out successfully."
    }
