# backend/app/services/email_service.py
"""
Email Service
Handles sending emails via SMTP
"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional
import logging

from ..config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


class EmailService:
    def __init__(self):
        self.smtp_host = settings.SMTP_HOST
        self.smtp_port = settings.SMTP_PORT
        self.smtp_user = settings.SMTP_USER
        self.smtp_password = settings.SMTP_PASSWORD
        self.from_email = settings.SMTP_FROM_EMAIL or settings.SMTP_USER
        self.from_name = settings.SMTP_FROM_NAME

    async def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None
    ) -> bool:
        """
        Send email via SMTP
        
        Args:
            to_email: Recipient email address
            subject: Email subject
            html_content: HTML email body
            text_content: Plain text email body (optional)
            
        Returns:
            True if email sent successfully
        """
        try:
            # Create message
            message = MIMEMultipart('alternative')
            message['Subject'] = subject
            message['From'] = f"{self.from_name} <{self.from_email}>"
            message['To'] = to_email

            # Add plain text version if provided
            if text_content:
                part1 = MIMEText(text_content, 'plain')
                message.attach(part1)

            # Add HTML version
            part2 = MIMEText(html_content, 'html')
            message.attach(part2)

            # Send email
            with smtplib.SMTP(self.smtp_host, self.smtp_port) as server:
                server.starttls()
                
                if self.smtp_user and self.smtp_password:
                    server.login(self.smtp_user, self.smtp_password)
                
                server.send_message(message)

            logger.info(f"Email sent successfully to {to_email}")
            return True

        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {str(e)}")
            return False

    async def send_2fa_code_email(
        self,
        email: str,
        name: str,
        code: str
    ) -> bool:
        """
        Send 2FA verification code email
        
        Args:
            email: User email
            name: User name
            code: 6-digit verification code
            
        Returns:
            True if sent successfully
        """
        subject = "Your WarpInsight Verification Code"
        
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #00E5FF 0%, #00B4D8 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                <h1 style="color: #071122; margin: 0; font-size: 28px;">WarpInsight</h1>
            </div>
            
            <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px;">
                <p style="font-size: 16px;">Hello {name},</p>
                
                <p style="font-size: 16px;">Your verification code is:</p>
                
                <div style="background: white; border: 2px solid #00E5FF; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
                    <p style="font-size: 32px; font-weight: bold; letter-spacing: 8px; margin: 0; color: #071122;">{code}</p>
                </div>
                
                <p style="font-size: 14px; color: #666;">This code will expire in 5 minutes.</p>
                
                <p style="font-size: 14px; color: #666;">
                    If you didn't request this code, please ignore this email or contact our support team.
                </p>
                
                <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
                
                <p style="font-size: 12px; color: #999; text-align: center;">
                    This is an automated message from WarpInsight. Please do not reply to this email.
                </p>
            </div>
        </body>
        </html>
        """
        
        text_content = f"""
        Hello {name},

        Your WarpInsight verification code is: {code}

        This code will expire in 5 minutes.

        If you didn't request this code, please ignore this email or contact our support team.

        ---
        This is an automated message from WarpInsight. Please do not reply to this email.
        """
        
        return await self.send_email(email, subject, html_content, text_content)

    async def send_password_reset_email(
        self,
        email: str,
        name: str,
        reset_token: str
    ) -> bool:
        """
        Send password reset email
        
        Args:
            email: User email
            name: User name
            reset_token: Password reset token
            
        Returns:
            True if sent successfully
        """
        # In production, this should be your actual frontend URL
        reset_url = f"http://localhost:3000/reset-password?token={reset_token}"
        
        subject = "Reset Your WarpInsight Password"
        
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #00E5FF 0%, #00B4D8 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                <h1 style="color: #071122; margin: 0; font-size: 28px;">WarpInsight</h1>
            </div>
            
            <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px;">
                <p style="font-size: 16px;">Hello {name},</p>
                
                <p style="font-size: 16px;">
                    We received a request to reset your password. Click the button below to choose a new password:
                </p>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="{reset_url}" 
                       style="background: linear-gradient(135deg, #00E5FF 0%, #00B4D8 100%); 
                              color: #071122; 
                              padding: 15px 40px; 
                              text-decoration: none; 
                              border-radius: 8px; 
                              font-weight: bold; 
                              display: inline-block;">
                        Reset Password
                    </a>
                </div>
                
                <p style="font-size: 14px; color: #666;">
                    Or copy and paste this link into your browser:
                </p>
                <p style="font-size: 12px; color: #00B4D8; word-break: break-all;">
                    {reset_url}
                </p>
                
                <p style="font-size: 14px; color: #666;">
                    This link will expire in 1 hour.
                </p>
                
                <p style="font-size: 14px; color: #666;">
                    If you didn't request a password reset, please ignore this email or contact our support team if you have concerns.
                </p>
                
                <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
                
                <p style="font-size: 12px; color: #999; text-align: center;">
                    This is an automated message from WarpInsight. Please do not reply to this email.
                </p>
            </div>
        </body>
        </html>
        """
        
        text_content = f"""
        Hello {name},

        We received a request to reset your password. Click the link below to choose a new password:

        {reset_url}

        This link will expire in 1 hour.

        If you didn't request a password reset, please ignore this email or contact our support team if you have concerns.

        ---
        This is an automated message from WarpInsight. Please do not reply to this email.
        """
        
        return await self.send_email(email, subject, html_content, text_content)

    async def send_welcome_email(
        self,
        email: str,
        name: str
    ) -> bool:
        """
        Send welcome email to new users
        
        Args:
            email: User email
            name: User name
            
        Returns:
            True if sent successfully
        """
        subject = "Welcome to WarpInsight!"
        
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #00E5FF 0%, #00B4D8 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                <h1 style="color: #071122; margin: 0; font-size: 28px;">WarpInsight</h1>
                <p style="color: #071122; margin: 10px 0 0 0;">Your data: the final frontier</p>
            </div>
            
            <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px;">
                <p style="font-size: 16px;">Hello {name},</p>
                
                <p style="font-size: 16px;">
                    Welcome aboard! We're excited to have you join WarpInsight.
                </p>
                
                <p style="font-size: 16px;">
                    You're now ready to embark on a mission to discover, understand, and optimize your site content.
                </p>
                
                <div style="background: white; border-left: 4px solid #00E5FF; padding: 20px; margin: 20px 0;">
                    <h3 style="margin-top: 0; color: #071122;">Getting Started</h3>
                    <ul style="padding-left: 20px;">
                        <li>Analyze your first page</li>
                        <li>Upload a CSV of URLs</li>
                        <li>Chat with your data using AI</li>
                        <li>Set up two-factor authentication</li>
                    </ul>
                </div>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="http://localhost:3000/dashboard" 
                       style="background: linear-gradient(135deg, #00E5FF 0%, #00B4D8 100%); 
                              color: #071122; 
                              padding: 15px 40px; 
                              text-decoration: none; 
                              border-radius: 8px; 
                              font-weight: bold; 
                              display: inline-block;">
                        Go to Dashboard
                    </a>
                </div>
                
                <p style="font-size: 14px; color: #666;">
                    If you have any questions, feel free to reach out to our support team.
                </p>
                
                <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
                
                <p style="font-size: 12px; color: #999; text-align: center;">
                    This is an automated message from WarpInsight. Please do not reply to this email.
                </p>
            </div>
        </body>
        </html>
        """
        
        text_content = f"""
        Hello {name},

        Welcome to WarpInsight! We're excited to have you join us.

        You're now ready to embark on a mission to discover, understand, and optimize your site content.

        Getting Started:
        - Analyze your first page
        - Upload a CSV of URLs
        - Chat with your data using AI
        - Set up two-factor authentication

        Visit your dashboard: http://localhost:3000/dashboard

        If you have any questions, feel free to reach out to our support team.

        ---
        This is an automated message from WarpInsight. Please do not reply to this email.
        """
        
        return await self.send_email(email, subject, html_content, text_content)