'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { listJobs } from '@/lib/api'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Sparkles, Plus, Image, Video, Clock, CheckCircle, XCircle, Loader2, LogOut } from 'lucide-react'
import type { Job } from '@/types'
import styles from './dashboard.module.css'

const statusIcons = {
    pending: Clock,
    processing: Loader2,
    completed: CheckCircle,
    failed: XCircle
}

export default function DashboardPage() {
    const router = useRouter()
    const [jobs, setJobs] = useState<Job[]>([])
    const [loading, setLoading] = useState(true)
    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                router.push('/auth/login')
                return
            }
            setUser(user)
            loadJobs()
        }
        checkAuth()
    }, [router])

    const loadJobs = async () => {
        try {
            const data = await listJobs()
            setJobs(data)
        } catch (err) {
            console.error('Failed to load jobs:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const interval = setInterval(loadJobs, 5000)
        return () => clearInterval(interval)
    }, [])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/')
    }

    if (!user) return null

    return (
        <div className={styles.page}>
            <nav className={styles.nav}>
                <div className={`container ${styles.navContent}`}>
                    <Link href="/" className={styles.logo}>
                        <Sparkles size={24} />
                        <span>AI Arena</span>
                    </Link>
                    <div className={styles.navLinks}>
                        <Link href="/create" className="btn btn-primary">
                            <Plus size={18} /> Create
                        </Link>
                        <button onClick={handleLogout} className="btn btn-ghost">
                            <LogOut size={18} /> Logout
                        </button>
                    </div>
                </div>
            </nav>

            <main className={`container ${styles.main}`}>
                <header className={styles.header}>
                    <h1>Your Creations</h1>
                    <p>Track your AI-generated images and videos</p>
                </header>

                {loading ? (
                    <div className={styles.loading}>
                        <Loader2 size={32} className="animate-pulse" />
                    </div>
                ) : jobs.length === 0 ? (
                    <div className={styles.empty}>
                        <div className={styles.emptyIcon}>
                            <Image size={48} />
                        </div>
                        <h2>No creations yet</h2>
                        <p>Start generating images and videos with AI</p>
                        <Link href="/create" className="btn btn-primary">
                            Create your first <Plus size={18} />
                        </Link>
                    </div>
                ) : (
                    <div className={styles.grid}>
                        {jobs.map((job) => {
                            const StatusIcon = statusIcons[job.status]
                            return (
                                <div key={job.id} className={`card ${styles.jobCard}`}>
                                    <div className={styles.jobHeader}>
                                        <div className={styles.jobType}>
                                            {job.type === 'image' ? <Image size={18} /> : <Video size={18} />}
                                            {job.type}
                                        </div>
                                        <div className={`${styles.jobStatus} ${styles[job.status]}`}>
                                            <StatusIcon size={16} className={job.status === 'processing' ? styles.spin : ''} />
                                            {job.status}
                                        </div>
                                    </div>

                                    {job.result_url && job.status === 'completed' && (
                                        <div className={styles.preview}>
                                            {job.type === 'image' ? (
                                                <img src={job.result_url} alt={job.prompt} />
                                            ) : (
                                                <video src={job.result_url} controls />
                                            )}
                                        </div>
                                    )}

                                    <p className={styles.prompt}>{job.prompt}</p>

                                    <div className={styles.jobMeta}>
                                        <span className={styles.provider}>{job.provider}</span>
                                        <span className={styles.date}>
                                            {new Date(job.created_at).toLocaleDateString()}
                                        </span>
                                    </div>

                                    {job.error && (
                                        <div className={styles.error}>{job.error}</div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}
            </main>
        </div>
    )
}
