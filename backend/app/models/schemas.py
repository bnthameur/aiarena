from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum


class JobType(str, Enum):
    IMAGE = "image"
    VIDEO = "video"


class JobStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class Provider(str, Enum):
    GEMINI = "gemini"
    KLING = "kling"
    VEO = "veo"


class GenerationRequest(BaseModel):
    prompt: str
    provider: Provider
    negative_prompt: Optional[str] = None
    width: int = 1024
    height: int = 1024


class VideoGenerationRequest(GenerationRequest):
    duration: int = 5
    fps: int = 24


class Job(BaseModel):
    id: str
    user_id: str
    type: JobType
    provider: Provider
    prompt: str
    status: JobStatus
    result_url: Optional[str] = None
    error: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class JobResponse(BaseModel):
    job_id: str
    status: JobStatus
    message: str
