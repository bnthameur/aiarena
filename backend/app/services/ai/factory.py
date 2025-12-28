from app.services.ai.base import BaseAIProvider
from app.services.ai.gemini import GeminiProvider
from app.services.ai.kling import KlingProvider
from app.services.ai.veo import VeoProvider


def get_ai_provider(provider_name: str) -> BaseAIProvider:
    providers = {
        "gemini": GeminiProvider,
        "kling": KlingProvider,
        "veo": VeoProvider,
    }
    
    provider_class = providers.get(provider_name)
    if not provider_class:
        raise ValueError(f"Unknown provider: {provider_name}")
    
    return provider_class()
