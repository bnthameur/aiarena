from app.tasks import celery_app
from app.core.supabase import get_supabase_client
from app.services.ai.factory import get_ai_provider
from datetime import datetime


@celery_app.task(bind=True)
def generate_image_task(
    self,
    job_id: str,
    provider: str,
    prompt: str,
    negative_prompt: str = None,
    width: int = 1024,
    height: int = 1024
):
    supabase = get_supabase_client()
    
    supabase.table("jobs").update({
        "status": "processing"
    }).eq("id", job_id).execute()
    
    try:
        ai_provider = get_ai_provider(provider)
        result_url = ai_provider.generate_image(
            prompt=prompt,
            negative_prompt=negative_prompt,
            width=width,
            height=height
        )
        
        supabase.table("jobs").update({
            "status": "completed",
            "result_url": result_url,
            "completed_at": datetime.utcnow().isoformat()
        }).eq("id", job_id).execute()
        
        return {"status": "completed", "result_url": result_url}
        
    except Exception as e:
        supabase.table("jobs").update({
            "status": "failed",
            "error": str(e),
            "completed_at": datetime.utcnow().isoformat()
        }).eq("id", job_id).execute()
        
        raise


@celery_app.task(bind=True)
def generate_video_task(
    self,
    job_id: str,
    provider: str,
    prompt: str,
    duration: int = 5,
    fps: int = 24
):
    supabase = get_supabase_client()
    
    supabase.table("jobs").update({
        "status": "processing"
    }).eq("id", job_id).execute()
    
    try:
        ai_provider = get_ai_provider(provider)
        result_url = ai_provider.generate_video(
            prompt=prompt,
            duration=duration,
            fps=fps
        )
        
        supabase.table("jobs").update({
            "status": "completed",
            "result_url": result_url,
            "completed_at": datetime.utcnow().isoformat()
        }).eq("id", job_id).execute()
        
        return {"status": "completed", "result_url": result_url}
        
    except Exception as e:
        supabase.table("jobs").update({
            "status": "failed",
            "error": str(e),
            "completed_at": datetime.utcnow().isoformat()
        }).eq("id", job_id).execute()
        
        raise
