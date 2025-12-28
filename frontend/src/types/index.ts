export type JobType = 'image' | 'video'
export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed'
export type Provider = 'gemini' | 'kling' | 'veo'

export interface Job {
    id: string
    user_id: string
    type: JobType
    provider: Provider
    prompt: string
    status: JobStatus
    result_url: string | null
    error: string | null
    created_at: string
    completed_at: string | null
}

export interface User {
    id: string
    email: string
    username?: string
    avatar_url?: string
    credits: number
}
