from typing import Optional
import httpx
from app.services.ai.base import BaseAIProvider
from app.config import get_settings


class VeoProvider(BaseAIProvider):
    """Google Veo 3.1 provider for video generation."""
    
    BASE_URL = "https://generativelanguage.googleapis.com/v1beta"
    
    def __init__(self):
        settings = get_settings()
        self.api_key = settings.veo_api_key
        self.client = httpx.Client(timeout=180.0)
    
    def generate_image(
        self,
        prompt: str,
        negative_prompt: Optional[str] = None,
        width: int = 1024,
        height: int = 1024
    ) -> str:
        # Veo is primarily a video generation model
        raise NotImplementedError("Image generation not supported by Veo provider")
    
    def generate_video(
        self,
        prompt: str,
        duration: int = 5,
        fps: int = 24
    ) -> str:
        response = self.client.post(
            f"{self.BASE_URL}/models/veo-3.1:generateVideo",
            params={"key": self.api_key},
            json={
                "prompt": prompt,
                "duration_seconds": duration,
                "fps": fps,
            }
        )
        response.raise_for_status()
        return response.json()["video_url"]
