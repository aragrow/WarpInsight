# backend/models/user.py
from utils import utc_now
from bson import ObjectId
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash

class User(UserMixin):
    def __init__(self, doc):
        self._doc = doc
        # Flask-Login expects .id as string
        self.id = str(doc.get("_id"))

    @property
    def roles(self):
        return self._doc.get("roles", [])

    @property
    def email(self):
        return self._doc.get("email")

    @property
    def name(self):
        return self._doc.get("name")

    def to_public(self):
        return UserModel.to_public(self._doc)


class UserModel:
    collection_name = "users"

    @classmethod
    def create_or_update_user(cls, db, email, name="", password=None, roles=None, is_active=True, is_verified=False):
        """
        Upsert user by email. If password is provided it should be a plaintext password
        (will be hashed here). Sets modified_at always, created_at on insert.
        Returns the user document (with ObjectId _id).
        """
        if not email:
            return None
        email_norm = email.lower()
        now = utc_now()
        roles = roles if roles is not None else ["user"]

        pwd_hash = None
        if password is not None:
            # password may already be a hash if caller hashed it; detect common werkzeug prefix "$pbkdf2" or "$pbkdf2:sha256"
            if password.startswith("$") and "$pbkdf2" in password:
                pwd_hash = password
            else:
                pwd_hash = generate_password_hash(password)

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

        db[cls.collection_name].update_one(
            {"email": email_norm},
            {"$set": doc, "$setOnInsert": set_on_insert},
            upsert=True,
        )

        return db[cls.collection_name].find_one({"email": email_norm})

    @classmethod
    def find_by_email(cls, db, email):
        if not email:
            return None
        return db[cls.collection_name].find_one({"email": email.lower()})

    @classmethod
    def get_user_by_id(cls, db, user_id):
        try:
            oid = ObjectId(user_id) if not isinstance(user_id, ObjectId) else user_id
        except Exception:
            return None
        return db[cls.collection_name].find_one({"_id": oid})

    @classmethod
    def verify_password(cls, user_or_doc, plaintext_password):
        """
        Accepts either a user doc or a dict-like with 'password' key.
        Returns True if matches, False otherwise.
        """
        if not user_or_doc:
            return False
        pwd_hash = user_or_doc.get("password")
        if not pwd_hash:
            return False
        return check_password_hash(pwd_hash, plaintext_password)

    @classmethod
    def delete_user(cls, db, user_id):
        try:
            oid = ObjectId(user_id) if not isinstance(user_id, ObjectId) else user_id
        except Exception:
            return None
        return db[cls.collection_name].delete_one({"_id": oid})

    @classmethod
    def list_users(cls, db, filter=None):
        filter = filter or {}
        return list(db[cls.collection_name].find(filter))

    @staticmethod
    def to_public(user):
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