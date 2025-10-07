# backend/app/services/totp_service.py
"""
TOTP Service
Handles Time-based One-Time Password (Authenticator app) functionality
"""
import pyotp
import qrcode
import io
import base64
from typing import Tuple
import logging

logger = logging.getLogger(__name__)


class TOTPService:
    def __init__(self):
        self.issuer_name = "WarpInsight"

    def generate_totp_secret(self) -> str:
        """
        Generate a new TOTP secret for user enrollment
        Returns base32-encoded secret
        """
        secret = pyotp.random_base32()
        logger.info("Generated new TOTP secret")
        return secret

    def get_provisioning_uri(self, secret: str, email: str) -> str:
        """
        Get provisioning URI for QR code generation
        
        Args:
            secret: TOTP secret
            email: User email for labeling
            
        Returns:
            otpauth:// URI string
        """
        totp = pyotp.TOTP(secret)
        uri = totp.provisioning_uri(
            name=email,
            issuer_name=self.issuer_name
        )
        return uri

    def generate_qr_code(self, secret: str, email: str) -> str:
        """
        Generate QR code image as base64 string
        
        Args:
            secret: TOTP secret
            email: User email
            
        Returns:
            Base64-encoded PNG image
        """
        uri = self.get_provisioning_uri(secret, email)
        
        # Generate QR code
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_L,
            box_size=10,
            border=4,
        )
        qr.add_data(uri)
        qr.make(fit=True)
        
        # Create image
        img = qr.make_image(fill_color="black", back_color="white")
        
        # Convert to base64
        buffer = io.BytesIO()
        img.save(buffer, format='PNG')
        img_str = base64.b64encode(buffer.getvalue()).decode()
        
        return f"data:image/png;base64,{img_str}"

    async def verify_totp(
        self, 
        secret: str, 
        code: str,
        window: int = 1
    ) -> bool:
        """
        Verify TOTP code
        
        Args:
            secret: Encrypted TOTP secret (needs decryption first)
            code: 6-digit code from user
            window: Time window for verification (default 1 = ±30 seconds)
            
        Returns:
            True if code is valid
        """
        if not secret or not code:
            return False

        try:
            # In production, decrypt the secret first
            # For now, assuming secret is already decrypted
            totp = pyotp.TOTP(secret)
            
            # Verify with time window (allows for slight time drift)
            is_valid = totp.verify(code, valid_window=window)
            
            if is_valid:
                logger.info("TOTP verification successful")
            else:
                logger.warning("TOTP verification failed")
                
            return is_valid
            
        except Exception as e:
            logger.error(f"TOTP verification error: {str(e)}")
            return False

    def get_current_code(self, secret: str) -> str:
        """
        Get current TOTP code (for testing purposes only)
        Should NOT be used in production
        """
        totp = pyotp.TOTP(secret)
        return totp.now()