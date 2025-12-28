from fastapi import APIRouter, HTTPException, Depends
from typing import List
from app.models.schemas import Job, JobStatus
from app.core.supabase import get_supabase_client
from app.core.auth import get_current_user_id

router = APIRouter()


@router.get("/jobs", response_model=List[Job])
async def list_jobs(
    user_id: str = Depends(get_current_user_id),
    status: JobStatus = None,
    limit: int = 50
):
    supabase = get_supabase_client()
    query = supabase.table("jobs").select("*").eq("user_id", user_id)
    
    if status:
        query = query.eq("status", status.value)
    
    result = query.order("created_at", desc=True).limit(limit).execute()
    return result.data


@router.get("/jobs/{job_id}", response_model=Job)
async def get_job(
    job_id: str,
    user_id: str = Depends(get_current_user_id)
):
    supabase = get_supabase_client()
    result = supabase.table("jobs").select("*").eq("id", job_id).eq("user_id", user_id).single().execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Job not found")
    
    return result.data
