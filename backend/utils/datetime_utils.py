# datetime_utils.py - WarpInsight DateTime Utilities
# Path: backend/utils/datetime_utils.py

from datetime import datetime, timedelta
from typing import Optional
import pytz


def utc_now() -> datetime:
    """
    Get current UTC datetime.
    Returns timezone-aware UTC datetime.
    """
    return datetime.now(pytz.UTC)


def utc_now_naive() -> datetime:
    """
    Get current UTC datetime without timezone info.
    Use this for MongoDB if storing as naive datetime.
    """
    return datetime.utcnow()


def to_utc(dt: datetime) -> datetime:
    """
    Convert datetime to UTC timezone.
    If naive, assumes it's already UTC.
    """
    if dt.tzinfo is None:
        return pytz.UTC.localize(dt)
    return dt.astimezone(pytz.UTC)


def from_timestamp(timestamp: float) -> datetime:
    """
    Convert Unix timestamp to UTC datetime.
    """
    return datetime.fromtimestamp(timestamp, tz=pytz.UTC)


def to_timestamp(dt: datetime) -> float:
    """
    Convert datetime to Unix timestamp.
    """
    return dt.timestamp()


def add_days(dt: datetime, days: int) -> datetime:
    """
    Add days to a datetime.
    """
    return dt + timedelta(days=days)


def add_hours(dt: datetime, hours: int) -> datetime:
    """
    Add hours to a datetime.
    """
    return dt + timedelta(hours=hours)


def add_minutes(dt: datetime, minutes: int) -> datetime:
    """
    Add minutes to a datetime.
    """
    return dt + timedelta(minutes=minutes)


def format_datetime(dt: datetime, format_str: str = "%Y-%m-%d %H:%M:%S") -> str:
    """
    Format datetime to string.
    """
    return dt.strftime(format_str)


def parse_datetime(date_str: str, format_str: str = "%Y-%m-%d %H:%M:%S") -> Optional[datetime]:
    """
    Parse string to datetime.
    Returns None if parsing fails.
    """
    try:
        return datetime.strptime(date_str, format_str)
    except ValueError:
        return None


def is_expired(dt: datetime, expiry_hours: int = 24) -> bool:
    """
    Check if a datetime has expired based on hours.
    """
    now = utc_now()
    expiry_time = dt + timedelta(hours=expiry_hours)
    return now > expiry_time


def time_until_expiry(dt: datetime, expiry_hours: int = 24) -> timedelta:
    """
    Get time remaining until expiry.
    Returns negative timedelta if already expired.
    """
    now = utc_now()
    expiry_time = dt + timedelta(hours=expiry_hours)
    return expiry_time - now