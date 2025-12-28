import { supabase } from './supabase'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface GenerateImageParams {
    prompt: string
    provider: 'gemini' | 'kling' | 'veo'
    negativePrompt?: string
    width?: number
    height?: number
}

interface GenerateVideoParams {
    prompt: string
    provider: 'gemini' | 'kling' | 'veo'
    duration?: number
    fps?: number
}

interface JobResponse {
    job_id: string
    status: string
    message: string
}

interface Job {
    id: string
    user_id: string
    type: 'image' | 'video'
    provider: string
    prompt: string
    status: 'pending' | 'processing' | 'completed' | 'failed'
    result_url: string | null
    error: string | null
    created_at: string
    completed_at: string | null
}

async function getAuthHeaders(): Promise<HeadersInit> {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) throw new Error('Not authenticated')

    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
    }
}

export async function generateImage(params: GenerateImageParams): Promise<JobResponse> {
    const headers = await getAuthHeaders()

    const response = await fetch(`${API_URL}/api/generate/image`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            prompt: params.prompt,
            provider: params.provider,
            negative_prompt: params.negativePrompt,
            width: params.width || 1024,
            height: params.height || 1024
        })
    })

    if (!response.ok) {
        throw new Error('Failed to generate image')
    }

    return response.json()
}

export async function generateVideo(params: GenerateVideoParams): Promise<JobResponse> {
    const headers = await getAuthHeaders()

    const response = await fetch(`${API_URL}/api/generate/video`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            prompt: params.prompt,
            provider: params.provider,
            duration: params.duration || 5,
            fps: params.fps || 24
        })
    })

    if (!response.ok) {
        throw new Error('Failed to generate video')
    }

    return response.json()
}

export async function getJob(jobId: string): Promise<Job> {
    const headers = await getAuthHeaders()

    const response = await fetch(`${API_URL}/api/jobs/${jobId}`, { headers })

    if (!response.ok) {
        throw new Error('Failed to fetch job')
    }

    return response.json()
}

export async function listJobs(status?: string): Promise<Job[]> {
    const headers = await getAuthHeaders()
    const url = new URL(`${API_URL}/api/jobs`)
    if (status) url.searchParams.set('status', status)

    const response = await fetch(url, { headers })

    if (!response.ok) {
        throw new Error('Failed to fetch jobs')
    }

    return response.json()
}
