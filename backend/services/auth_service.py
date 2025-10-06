# backend/services/auth_service.py
from argon2 import PasswordHasher
from pymongo.errors import DuplicateKeyError
from ..utils import utc_now
from bson import ObjectId

ph = PasswordHasher()

def register(db, name, email, password, roles=None, is_active=True, is_verified=False):
    """
    Create a new user, hashing the password with Argon2.
    Returns the created user document (with ObjectId _id).
    Raises DuplicateKeyError if email already exists.
    Raises ValueError for validation errors.
    """
    if not name or not email or not password:
        raise ValueError("Name, email, and password are required")
    if len(password) < 8:
        raise ValueError("Password too short")
    roles = roles or ["user"]
    now = utc_now()

    hashed = ph.hash(password)
    user_doc = {
        "name": name,
        "email": email.lower(),
        "password": hashed,
        "roles": roles,
        "is_active": bool(is_active),
        "is_verified": bool(is_verified),
        "created_at": now,
        "updated_at": now,
    }
    try:
        result = db.users.insert_one(user_doc)
        user_doc["_id"] = result.inserted_id
        return user_doc
    except DuplicateKeyError:
        # propagate with friendly message
        raise DuplicateKeyError("Email already registered")

def verify_password(stored_hash, candidate):
    try:
        return ph.verify(stored_hash, candidate)
    except Exception:
        return False