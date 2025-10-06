# backend/models/role.py
from utils import utc_now

class RoleModel:
    collection_name = "roles"

    DEFAULT_ROLES = [
        {"name": "admin", "description": "Administrator", "permissions": ["*"]},
        {"name": "user", "description": "Regular user", "permissions": ["read", "write"]},
        {"name": "guest", "description": "Read-only", "permissions": ["read"]},
    ]

    @classmethod
    def create_or_update_role(cls, db, name, description="", permissions=None):
        permissions = permissions or []
        now = utc_now()
        doc = {
            "name": name,
            "description": description,
            "permissions": permissions,
            "modified_at": now,
        }
        db[cls.collection_name].update_one(
            {"name": name},
            {"$set": doc, "$setOnInsert": {"created_at": now}},
            upsert=True,
        )
        return db[cls.collection_name].find_one({"name": name})

    @classmethod
    def get_role(cls, db, name):
        return db[cls.collection_name].find_one({"name": name})

    @classmethod
    def delete_role(cls, db, name):
        return db[cls.collection_name].delete_one({"name": name})

    @classmethod
    def list_roles(cls, db, filter=None):
        filter = filter or {}
        return list(db[cls.collection_name].find(filter))

    @classmethod
    def ensure_default_roles(cls, db):
        for r in cls.DEFAULT_ROLES:
            cls.create_or_update_role(db, r["name"], r.get("description", ""), r.get("permissions", []))

    @classmethod
    def validate_role(cls, db, role_name):
        if not role_name:
            return False
        return db[cls.collection_name].find_one({"name": role_name}) is not None