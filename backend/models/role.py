# role.py - WarpInsight Role Model (FastAPI + Motor for async MongoDB)
# Path: backend/models/role.py

from typing import Optional, Dict, Any, List
from datetime import datetime


def utc_now():
    """Get current UTC datetime"""
    return datetime.utcnow()


class RoleModel:
    """Role database operations"""
    collection_name = "roles"
    
    DEFAULT_ROLES = [
        {"name": "admin", "description": "Administrator", "permissions": ["*"]},
        {"name": "user", "description": "Regular user", "permissions": ["read", "write"]},
        {"name": "guest", "description": "Read-only", "permissions": ["read"]},
    ]
    
    @classmethod
    async def create_or_update_role(
        cls,
        db,
        name: str,
        description: str = "",
        permissions: Optional[List[str]] = None
    ) -> Optional[Dict[str, Any]]:
        """
        Create or update a role by name.
        Returns the role document.
        """
        permissions = permissions or []
        now = utc_now()
        
        doc = {
            "name": name,
            "description": description,
            "permissions": permissions,
            "modified_at": now,
        }
        
        await db[cls.collection_name].update_one(
            {"name": name},
            {"$set": doc, "$setOnInsert": {"created_at": now}},
            upsert=True,
        )
        
        return await db[cls.collection_name].find_one({"name": name})
    
    @classmethod
    async def get_role(cls, db, name: str) -> Optional[Dict[str, Any]]:
        """Get role by name"""
        return await db[cls.collection_name].find_one({"name": name})
    
    @classmethod
    async def delete_role(cls, db, name: str):
        """Delete role by name"""
        return await db[cls.collection_name].delete_one({"name": name})
    
    @classmethod
    async def list_roles(
        cls,
        db,
        filter_dict: Optional[Dict] = None
    ) -> List[Dict[str, Any]]:
        """List all roles with optional filter"""
        filter_dict = filter_dict or {}
        cursor = db[cls.collection_name].find(filter_dict)
        return await cursor.to_list(length=None)
    
    @classmethod
    async def ensure_default_roles(cls, db):
        """
        Ensure default roles exist in the database.
        Call this on application startup.
        """
        for role in cls.DEFAULT_ROLES:
            await cls.create_or_update_role(
                db,
                role["name"],
                role.get("description", ""),
                role.get("permissions", [])
            )
    
    @classmethod
    async def validate_role(cls, db, role_name: str) -> bool:
        """
        Check if a role exists.
        Returns True if role exists, False otherwise.
        """
        if not role_name:
            return False
        role = await db[cls.collection_name].find_one({"name": role_name})
        return role is not None
    
    @classmethod
    async def has_permission(
        cls,
        db,
        role_name: str,
        permission: str
    ) -> bool:
        """
        Check if a role has a specific permission.
        Admin role (*) has all permissions.
        """
        role = await cls.get_role(db, role_name)
        if not role:
            return False
        
        permissions = role.get("permissions", [])
        
        # Check for wildcard (admin)
        if "*" in permissions:
            return True
        
        # Check for specific permission
        return permission in permissions
    
    @classmethod
    async def add_permission(
        cls,
        db,
        role_name: str,
        permission: str
    ) -> bool:
        """
        Add a permission to a role.
        Returns True if successful.
        """
        result = await db[cls.collection_name].update_one(
            {"name": role_name},
            {
                "$addToSet": {"permissions": permission},
                "$set": {"modified_at": utc_now()}
            }
        )
        return result.modified_count > 0
    
    @classmethod
    async def remove_permission(
        cls,
        db,
        role_name: str,
        permission: str
    ) -> bool:
        """
        Remove a permission from a role.
        Returns True if successful.
        """
        result = await db[cls.collection_name].update_one(
            {"name": role_name},
            {
                "$pull": {"permissions": permission},
                "$set": {"modified_at": utc_now()}
            }
        )
        return result.modified_count > 0


# Convenience functions for imports

async def get_role(db, name: str) -> Optional[Dict[str, Any]]:
    """Get role by name - convenience function"""
    return await RoleModel.get_role(db, name)


async def validate_role(db, role_name: str) -> bool:
    """Validate role exists - convenience function"""
    return await RoleModel.validate_role(db, role_name)


async def has_permission(db, role_name: str, permission: str) -> bool:
    """Check if role has permission - convenience function"""
    return await RoleModel.has_permission(db, role_name, permission)


async def ensure_default_roles(db):
    """Ensure default roles - convenience function"""
    await RoleModel.ensure_default_roles(db)