from fastapi import APIRouter, HTTPException, Depends, Header
from app.models.schemas import (
    GenerationRequest,
    VideoGenerationRequest,
    JobResponse,
    JobStatus,
    JobType,
)
from app.tasks.generation import generate_image_task, generate_video_task
from app.core.supabase import get_supabase_client
from app.core.auth import get_current_user_id
import uuid

router = APIRouter()


@router.post("/generate/image", response_model=JobResponse)
async def generate_image(
    request: GenerationRequest,
    user_id: str = Depends(get_current_user_id)
):
    job_id = str(uuid.uuid4())
    
    supabase = get_supabase_client()
    supabase.table("jobs").insert({
        "id": job_id,
        "user_id": user_id,
        "type": JobType.IMAGE.value,
        "provider": request.provider.value,
        "prompt": request.prompt,
        "status": JobStatus.PENDING.value,
    }).execute()
    
    generate_image_task.delay(
        job_id=job_id,
        provider=request.provider.value,
        prompt=request.prompt,
        negative_prompt=request.negative_prompt,
        width=request.width,
        height=request.height,
    )
    
    return JobResponse(
        job_id=job_id,
        status=JobStatus.PENDING,
        message="Image generation queued"
    )


@router.post("/generate/video", response_model=JobResponse)
async def generate_video(
    request: VideoGenerationRequest,
    user_id: str = Depends(get_current_user_id)
):
    job_id = str(uuid.uuid4())
    
    supabase = get_supabase_client()
    supabase.table("jobs").insert({
        "id": job_id,
        "user_id": user_id,
        "type": JobType.VIDEO.value,
        "provider": request.provider.value,
        "prompt": request.prompt,
        "status": JobStatus.PENDING.value,
    }).execute()
    
    generate_video_task.delay(
        job_id=job_id,
        provider=request.provider.value,
        prompt=request.prompt,
        duration=request.duration,
        fps=request.fps,
    )
    
    return JobResponse(
        job_id=job_id,
        status=JobStatus.PENDING,
        message="Video generation queued"
    )
