# user.py - WarpInsight User Model (FastAPI + Motor for async MongoDB)
# Path: backend/models/user.py

from typing import Optional, Dict, Any, List
from bson import ObjectId
from passlib.context import CryptContext
from utils.datetime_utils import utc_now

# Password hashing context (replaces werkzeug)
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class User:
    """User wrapper class (replaces Flask-Login UserMixin)"""
    
    def __init__(self, doc: Dict[str, Any]):
        self._doc = doc
        self.id = str(doc.get("_id"))
    
    @property
    def roles(self) -> List[str]:
        return self._doc.get("roles", [])
    
    @property
    def email(self) -> str:
        return self._doc.get("email")
    
    @property
    def name(self) -> str:
        return self._doc.get("name")
    
    @property
    def is_active(self) -> bool:
        return self._doc.get("is_active", True)
    
    @property
    def is_verified(self) -> bool:
        return self._doc.get("is_verified", False)
    
    def to_public(self) -> Dict[str, Any]:
        return UserModel.to_public(self._doc)


class UserModel:
    """User database operations"""
    collection_name = "users"
    
    @classmethod
    async def create_or_update_user(
        cls,
        db,
        email: str,
        name: str = "",
        password: Optional[str] = None,
        roles: Optional[List[str]] = None,
        is_active: bool = True,
        is_verified: bool = False
    ) -> Optional[Dict[str, Any]]:
        """
        Upsert user by email. If password is provided it should be plaintext
        (will be hashed here). Returns the user document.
        """
        if not email:
            return None
        
        email_norm = email.lower()
        now = utc_now()
        roles = roles if roles is not None else ["user"]
        
        pwd_hash = None
        if password is not None:
            # Check if already hashed (bcrypt starts with $2b$)
            if password.startswith("$2b$") or password.startswith("$2a$"):
                pwd_hash = password
            else:
                pwd_hash = pwd_context.hash(password)
        
        doc = {
            "email": email_norm,
            "name": name,
            "roles": roles,
            "is_active": bool(is_active),
            "is_verified": bool(is_verified),
            "modified_at": now,
        }
        if pwd_hash is not None:
            doc["password"] = pwd_hash
        
        set_on_insert = {
            "email": email_norm,
            "created_at": now,
            "name": name if name is not None else "",
            "roles": roles,
            "is_active": bool(is_active),
            "is_verified": bool(is_verified),
        }
        if pwd_hash is not None:
            set_on_insert["password"] = pwd_hash
        
        await db[cls.collection_name].update_one(
            {"email": email_norm},
            {"$set": doc, "$setOnInsert": set_on_insert},
            upsert=True,
        )
        
        return await db[cls.collection_name].find_one({"email": email_norm})
    
    @classmethod
    async def find_by_email(cls, db, email: str) -> Optional[Dict[str, Any]]:
        """Find user by email"""
        if not email:
            return None
        return await db[cls.collection_name].find_one({"email": email.lower()})
    
    @classmethod
    async def get_user_by_id(cls, db, user_id: str) -> Optional[Dict[str, Any]]:
        """Get user by ID"""
        try:
            oid = ObjectId(user_id) if not isinstance(user_id, ObjectId) else user_id
        except Exception:
            return None
        return await db[cls.collection_name].find_one({"_id": oid})
    
    @classmethod
    def verify_password(cls, user_or_doc: Dict[str, Any], plaintext_password: str) -> bool:
        """
        Verify password against hash.
        Accepts either a user doc or dict with 'password' key.
        """
        if not user_or_doc:
            return False
        pwd_hash = user_or_doc.get("password")
        if not pwd_hash:
            return False
        return pwd_context.verify(plaintext_password, pwd_hash)
    
    @classmethod
    async def delete_user(cls, db, user_id: str):
        """Delete user by ID"""
        try:
            oid = ObjectId(user_id) if not isinstance(user_id, ObjectId) else user_id
        except Exception:
            return None
        return await db[cls.collection_name].delete_one({"_id": oid})
    
    @classmethod
    async def list_users(cls, db, filter_dict: Optional[Dict] = None) -> List[Dict[str, Any]]:
        """List all users with optional filter"""
        filter_dict = filter_dict or {}
        cursor = db[cls.collection_name].find(filter_dict)
        return await cursor.to_list(length=None)
    
    @staticmethod
    def to_public(user: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
        """Convert user document to public format (no password)"""
        if not user:
            return None
        return {
            "id": str(user.get("_id")),
            "name": user.get("name"),
            "email": user.get("email"),
            "roles": user.get("roles", []),
            "is_active": bool(user.get("is_active", True)),
            "is_verified": bool(user.get("is_verified", False)),
            "created_at": user.get("created_at"),
            "modified_at": user.get("modified_at"),
        }


# Convenience functions for imports
async def find_by_email(db, email: str) -> Optional[Dict[str, Any]]:
    """Find user by email - convenience function"""
    return await UserModel.find_by_email(db, email)


def to_public(user: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    """Convert to public format - convenience function"""
    return UserModel.to_public(user)


async def create_user(
    db,
    email: str,
    password: str,
    name: str = "",
    roles: Optional[List[str]] = None
) -> Optional[Dict[str, Any]]:
    """Create new user - convenience function"""
    return await UserModel.create_or_update_user(
        db=db,
        email=email,
        name=name,
        password=password,
        roles=roles,
        is_active=True,
        is_verified=False
    )


def verify_password(user: Dict[str, Any], password: str) -> bool:
    """Verify password - convenience function"""
    return UserModel.verify_password(user, password)