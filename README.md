# AI Arena

A full-stack platform for generating images and videos using multiple AI providers. Built with Next.js, FastAPI, and Celery for async job processing.

## What it does

Users can write prompts and generate images or videos through different AI models (Gemini, Kling AI, Veo 3.1). Jobs run in the background via Celery workers, so the UI stays responsive while heavy generation tasks complete.

## Architecture Overview

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Next.js 14    │────▶│    FastAPI      │────▶│  Celery Worker  │
│   Frontend      │     │    Backend      │     │                 │
│   (Port 3000)   │     │   (Port 8000)   │     │  AI Processing  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
         │                      │                       │
         │                      │                       │
         ▼                      ▼                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                         Supabase                                │
│           (Auth, Database, Storage, Real-time)                  │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
                    ┌─────────────────┐
                    │      Redis      │
                    │  (Task Queue)   │
                    └─────────────────┘
```

## Tech Stack

**Frontend**
- Next.js 14 with App Router
- React 18
- Supabase SSR for server-side auth
- CSS Modules for styling
- Lucide React for icons

**Backend**
- FastAPI with async support
- Celery for background job processing
- Redis as message broker
- Pydantic for validation

**Infrastructure**
- Supabase (Postgres + Auth + Storage)
- Docker Compose for local dev
- Row Level Security for data isolation

## Project Structure

```
├── frontend/
│   ├── src/
│   │   ├── app/           # Next.js pages (auth, create, dashboard)
│   │   ├── lib/           # Supabase client setup
│   │   └── types/         # TypeScript definitions
│   └── Dockerfile
│
├── backend/
│   ├── app/
│   │   ├── api/routes/    # FastAPI endpoints (generation, jobs, health)
│   │   ├── services/ai/   # AI provider implementations
│   │   │   ├── gemini.py  # Google Gemini integration
│   │   │   ├── kling.py   # Kling AI integration
│   │   │   └── veo.py     # Veo 3.1 integration
│   │   ├── tasks/         # Celery task definitions
│   │   └── core/          # Supabase client, shared utilities
│   └── Dockerfile
│
├── scripts/
│   └── init-db.sql        # Database schema + RLS policies
│
└── docker-compose.yml     # Full stack orchestration
```

## Getting Started

### Prerequisites

- Docker and Docker Compose
- A Supabase project (free tier works fine)
- API keys for the AI providers you want to use

### 1. Clone and configure

```bash
git clone https://github.com/bnthameur/aiarena.git
cd aiarena
cp .env.example .env
```

Edit `.env` with your keys:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=your-anon-key

# AI Providers (add the ones you have)
GEMINI_API_KEY=your-gemini-key
KLING_API_KEY=your-kling-key
VEO_API_KEY=your-veo-key
```

### 2. Set up the database

Run `scripts/init-db.sql` in your Supabase SQL editor. This creates:

- `profiles` table - extends auth.users with credits and username
- `jobs` table - tracks generation requests and their status
- RLS policies so users only see their own data
- Trigger to auto-create profiles on signup

### 3. Run it

```bash
docker-compose up -d
```

That spins up:
- Frontend at `http://localhost:3000`
- Backend API at `http://localhost:8000`
- Celery worker for processing jobs
- Redis for the task queue

## How Generation Works

1. User submits a prompt via the frontend
2. Frontend calls `POST /api/generate` with prompt + selected provider
3. Backend creates a job record in Supabase (status: pending)
4. Backend queues a Celery task and returns the job ID immediately
5. Worker picks up the task, calls the AI provider API
6. Worker updates the job record with result URL or error
7. Frontend polls or subscribes to job status updates

The factory pattern in `services/ai/factory.py` picks the right provider implementation based on what the user selected.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| POST | `/api/generate` | Start a new generation job |
| GET | `/api/jobs` | List user's jobs |
| GET | `/api/jobs/{id}` | Get specific job status |

## Database Schema

**profiles**
```sql
id          uuid (references auth.users)
username    text unique
avatar_url  text
credits     integer default 100
created_at  timestamptz
```

**jobs**
```sql
id           uuid
user_id      uuid (references profiles)
type         'image' | 'video'
provider     text (gemini, kling, veo)
prompt       text
status       'pending' | 'processing' | 'completed' | 'failed'
result_url   text (nullable)
error        text (nullable)
created_at   timestamptz
completed_at timestamptz (nullable)
```

## Adding a New AI Provider

1. Create a new file in `backend/app/services/ai/` (e.g., `newprovider.py`)
2. Extend the `BaseAIProvider` class
3. Implement `generate_image()` and/or `generate_video()`
4. Register it in `factory.py`

Example skeleton:

```python
from .base import BaseAIProvider

class NewProvider(BaseAIProvider):
    def __init__(self, api_key: str):
        self.api_key = api_key
    
    async def generate_image(self, prompt: str) -> str:
        # Call the API, return the image URL
        pass
    
    async def generate_video(self, prompt: str) -> str:
        # Call the API, return the video URL
        pass
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | Yes | Supabase anon/public key |
| `GEMINI_API_KEY` | No | Google Gemini API key |
| `KLING_API_KEY` | No | Kling AI API key |
| `VEO_API_KEY` | No | Veo 3.1 API key |
| `REDIS_URL` | No | Defaults to `redis://redis:6379/0` |

## Development

### Running without Docker

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**Worker:**
```bash
cd backend
celery -A app.tasks.celery_app worker --loglevel=info
```

You'll need Redis running locally (`redis-server` or via Docker).

### Hot reload

Both frontend and backend support hot reload in development. The Docker Compose mounts local directories as volumes, so changes reflect immediately.

## Troubleshooting

**Jobs stuck in 'pending'**
- Check if the worker is running: `docker-compose logs worker`
- Verify Redis connection: `docker-compose logs redis`

**Auth not working**
- Make sure you ran `init-db.sql` in Supabase
- Check that your Supabase URL and anon key are correct

**AI generation fails**
- Check worker logs for the actual error
- Verify your API keys are valid and have quota remaining

## License

MIT
