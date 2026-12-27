"""Photo / audio upload helper.

If Cloudinary env vars are set we upload there (unsigned preset).
Otherwise the client sends us a URL (or data URL) and we store it as-is,
so the project runs with zero third-party accounts.
"""
import hashlib
import urllib.parse

from ..config import settings


def upload_configured() -> bool:
    return bool(settings.cloudinary_cloud_name and settings.cloudinary_upload_preset)


def cloudinary_unsigned_url() -> dict:
    """Fields the browser needs for a direct unsigned upload."""
    return {
        "cloud_name": settings.cloudinary_cloud_name,
        "upload_preset": settings.cloudinary_upload_preset,
    }


def accept_media_url(url: str) -> str:
    """Validate + normalise a media URL that the client already uploaded."""
    url = url.strip()
    if not url:
        raise ValueError("Empty media url")
    if url.startswith("data:image/"):
        # inline placeholder — keep it short, do not store megabyte blobs
        if len(url) > 200_000:
            raise ValueError("Image too large")
        return url
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme not in ("http", "https"):
        raise ValueError("Only http(s) urls are allowed")
    return url


def short_hash(text: str) -> str:
    return hashlib.sha1(text.encode()).hexdigest()[:8]
