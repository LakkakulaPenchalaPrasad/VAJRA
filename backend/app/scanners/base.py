from abc import ABC, abstractmethod
from typing import List, Dict, Any
from urllib.parse import urlparse

class BaseScanner(ABC):
    def __init__(self, target_url: str):
        self.target_url = target_url
        parsed = urlparse(target_url if "://" in target_url else f"https://{target_url}")
        self.scheme = parsed.scheme or "https"
        self.hostname = parsed.hostname or parsed.netloc.split(":")[0]
        self.port = parsed.port or (443 if self.scheme == "https" else 80)
        self.netloc = parsed.netloc
        self.origin = f"{self.scheme}://{self.netloc}"
        self.parsed = parsed

    @abstractmethod
    async def scan(self) -> List[Dict[str, Any]]:
        pass
