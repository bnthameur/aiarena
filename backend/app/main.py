from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import generation, jobs, health


app = FastAPI(
    title="AI Arena API",
    description="Backend for AI content generation platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, tags=["Health"])
app.include_router(generation.router, prefix="/api", tags=["Generation"])
app.include_router(jobs.router, prefix="/api", tags=["Jobs"])
