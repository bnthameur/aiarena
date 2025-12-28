from typing import Optional
import httpx
from app.services.ai.base import BaseAIProvider
from app.config import get_settings


class KlingProvider(BaseAIProvider):
    """Kling AI provider for image and video generation."""
    
    BASE_URL = "https://api.kling.ai/v1"  # Placeholder URL
    
    def __init__(self):
        settings = get_settings()
        self.api_key = settings.kling_api_key
        self.client = httpx.Client(
            base_url=self.BASE_URL,
            headers={"Authorization": f"Bearer {self.api_key}"},
            timeout=120.0
        )
    
    def generate_image(
        self,
        prompt: str,
        negative_prompt: Optional[str] = None,
        width: int = 1024,
        height: int = 1024
    ) -> str:
        response = self.client.post(
            "/images/generate",
            json={
                "prompt": prompt,
                "negative_prompt": negative_prompt,
                "width": width,
                "height": height,
            }
        )
        response.raise_for_status()
        return response.json()["image_url"]
    
    def generate_video(
        self,
        prompt: str,
        duration: int = 5,
        fps: int = 24
    ) -> str:
        response = self.client.post(
            "/videos/generate",
            json={
                "prompt": prompt,
                "duration": duration,
                "fps": fps,
            }
        )
        response.raise_for_status()
        return response.json()["video_url"]
