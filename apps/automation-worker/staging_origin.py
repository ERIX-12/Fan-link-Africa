import os
from urllib.parse import urlparse


def validated_staging_origin() -> tuple[str, str] | None:
    base_url = os.getenv("FANLINK_APP_URL", "").rstrip("/")
    parsed = urlparse(base_url)
    expected_host = os.getenv("FANLINK_STAGING_HOST", "").strip().lower()
    hostname = (parsed.hostname or "").lower()
    try:
        port = parsed.port
    except ValueError:
        return None
    if (
        parsed.scheme != "https"
        or not hostname
        or not expected_host
        or hostname != expected_host
        or "staging" not in hostname
        or hostname == "fanlink-africa-7kqu.onrender.com"
        or parsed.username
        or parsed.password
        or port not in (None, 443)
    ):
        return None
    return base_url, hostname
