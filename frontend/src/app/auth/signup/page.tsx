'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Sparkles, Mail, Lock, User, ArrowRight } from 'lucide-react'
import styles from '../login/auth.module.css'

export default function SignupPage() {
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [username, setUsername] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { username }
            }
        })

        if (error) {
            setError(error.message)
            setLoading(false)
            return
        }

        router.push('/dashboard')
    }

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                <Link href="/" className={styles.logo}>
                    <Sparkles size={28} />
                    <span>AI Arena</span>
                </Link>

                <div className={`card ${styles.formCard}`}>
                    <h1 className={styles.title}>Create account</h1>
                    <p className={styles.subtitle}>Start generating with AI</p>

                    <form onSubmit={handleSignup} className={styles.form}>
                        {error && <div className={styles.error}>{error}</div>}

                        <div className={styles.field}>
                            <label className="label">Username</label>
                            <div className={styles.inputWrapper}>
                                <User size={18} className={styles.inputIcon} />
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="johndoe"
                                    className="input"
                                    required
                                />
                            </div>
                        </div>

                        <div className={styles.field}>
                            <label className="label">Email</label>
                            <div className={styles.inputWrapper}>
                                <Mail size={18} className={styles.inputIcon} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="input"
                                    required
                                />
                            </div>
                        </div>

                        <div className={styles.field}>
                            <label className="label">Password</label>
                            <div className={styles.inputWrapper}>
                                <Lock size={18} className={styles.inputIcon} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="input"
                                    minLength={6}
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Creating account...' : 'Create Account'}
                            <ArrowRight size={18} />
                        </button>
                    </form>

                    <p className={styles.switchText}>
                        Already have an account?{' '}
                        <Link href="/auth/login" className={styles.link}>Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    )
}
