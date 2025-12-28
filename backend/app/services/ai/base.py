from abc import ABC, abstractmethod
from typing import Optional


class BaseAIProvider(ABC):
    
    @abstractmethod
    def generate_image(
        self,
        prompt: str,
        negative_prompt: Optional[str] = None,
        width: int = 1024,
        height: int = 1024
    ) -> str:
        """Generate an image and return the URL."""
        pass
    
    @abstractmethod
    def generate_video(
        self,
        prompt: str,
        duration: int = 5,
        fps: int = 24
    ) -> str:
        """Generate a video and return the URL."""
        pass
