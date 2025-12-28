'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { generateImage, generateVideo } from '@/lib/api'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Sparkles, Image, Video, Wand2, ArrowLeft, Loader2 } from 'lucide-react'
import type { Provider } from '@/types'
import styles from './create.module.css'

const providers: { id: Provider; name: string; types: ('image' | 'video')[] }[] = [
    { id: 'gemini', name: 'Gemini', types: ['image'] },
    { id: 'kling', name: 'Kling AI', types: ['image', 'video'] },
    { id: 'veo', name: 'Veo 3.1', types: ['video'] },
]

export default function CreatePage() {
    const router = useRouter()
    const [type, setType] = useState<'image' | 'video'>('image')
    const [provider, setProvider] = useState<Provider>('gemini')
    const [prompt, setPrompt] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) router.push('/auth/login')
        }
        checkAuth()
    }, [router])

    const availableProviders = providers.filter(p => p.types.includes(type))

    useEffect(() => {
        if (!availableProviders.find(p => p.id === provider)) {
            setProvider(availableProviders[0]?.id || 'gemini')
        }
    }, [type, availableProviders, provider])

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            setError('Please enter a prompt')
            return
        }

        setLoading(true)
        setError('')

        try {
            if (type === 'image') {
                await generateImage({ prompt, provider })
            } else {
                await generateVideo({ prompt, provider })
            }
            router.push('/dashboard')
        } catch (err) {
            setError('Failed to start generation. Please try again.')
            setLoading(false)
        }
    }

    return (
        <div className={styles.page}>
            <nav className={styles.nav}>
                <div className={`container ${styles.navContent}`}>
                    <Link href="/dashboard" className={styles.back}>
                        <ArrowLeft size={20} />
                        Back to Dashboard
                    </Link>
                    <Link href="/" className={styles.logo}>
                        <Sparkles size={24} />
                        <span>AI Arena</span>
                    </Link>
                </div>
            </nav>

            <main className={`container ${styles.main}`}>
                <div className={styles.createCard}>
                    <header className={styles.header}>
                        <h1>Create with AI</h1>
                        <p>Generate stunning images and videos from text</p>
                    </header>

                    <div className={styles.typeSelector}>
                        <button
                            className={`${styles.typeBtn} ${type === 'image' ? styles.active : ''}`}
                            onClick={() => setType('image')}
                        >
                            <Image size={20} />
                            Image
                        </button>
                        <button
                            className={`${styles.typeBtn} ${type === 'video' ? styles.active : ''}`}
                            onClick={() => setType('video')}
                        >
                            <Video size={20} />
                            Video
                        </button>
                    </div>

                    <div className={styles.field}>
                        <label className="label">AI Model</label>
                        <div className={styles.providerGrid}>
                            {availableProviders.map((p) => (
                                <button
                                    key={p.id}
                                    className={`${styles.providerBtn} ${provider === p.id ? styles.active : ''}`}
                                    onClick={() => setProvider(p.id)}
                                >
                                    {p.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className={styles.field}>
                        <label className="label">Prompt</label>
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder={type === 'image'
                                ? "A futuristic city at sunset with flying cars and neon lights..."
                                : "A cinematic drone shot over mountain peaks at golden hour..."
                            }
                            className={`input ${styles.textarea}`}
                            rows={4}
                        />
                    </div>

                    {error && <div className={styles.error}>{error}</div>}

                    <button
                        onClick={handleGenerate}
                        disabled={loading}
                        className={`btn btn-primary ${styles.generateBtn}`}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={20} className={styles.spin} />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Wand2 size={20} />
                                Generate {type}
                            </>
                        )}
                    </button>
                </div>
            </main>
        </div>
    )
}
