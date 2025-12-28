from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    supabase_url: str
    supabase_key: str
    redis_url: str = "redis://localhost:6379/0"
    
    gemini_api_key: str = ""
    kling_api_key: str = ""
    veo_api_key: str = ""
    
    class Config:
        env_file = ".env"


@lru_cache
def get_settings() -> Settings:
    return Settings()
