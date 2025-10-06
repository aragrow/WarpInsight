# backend/utils.py
from datetime import datetime, timezone

def utc_now():
    """Timezone-aware UTC now"""
    return datetime.now(timezone.utc)