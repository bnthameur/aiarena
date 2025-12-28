'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Sparkles, Image, Video, Zap, ArrowRight } from 'lucide-react'
import styles from './page.module.css'

export default function Home() {
    return (
        <div className={styles.page}>
            <nav className={styles.nav}>
                <div className={`container ${styles.navContent}`}>
                    <Link href="/" className={styles.logo}>
                        <Sparkles size={24} />
                        <span>AI Arena</span>
                    </Link>
                    <div className={styles.navLinks}>
                        <Link href="/create" className="btn btn-ghost">Create</Link>
                        <Link href="/auth/login" className="btn btn-secondary">Sign In</Link>
                    </div>
                </div>
            </nav>

            <main className={styles.main}>
                <section className={styles.hero}>
                    <div className={styles.heroBg}></div>
                    <div className={`container ${styles.heroContent}`}>
                        <h1 className={styles.heroTitle}>
                            Create stunning visuals with{' '}
                            <span className="text-gradient">AI power</span>
                        </h1>
                        <p className={styles.heroSubtitle}>
                            Generate images and videos using the most advanced AI models.
                            From imagination to reality in seconds.
                        </p>
                        <div className={styles.heroActions}>
                            <Link href="/create" className="btn btn-primary">
                                Start Creating <ArrowRight size={18} />
                            </Link>
                            <Link href="/auth/signup" className="btn btn-secondary">
                                Create Account
                            </Link>
                        </div>
                    </div>
                </section>

                <section className={styles.features}>
                    <div className="container">
                        <div className={styles.featuresGrid}>
                            <div className={`card ${styles.featureCard}`}>
                                <div className={styles.featureIcon}>
                                    <Image size={28} />
                                </div>
                                <h3>Image Generation</h3>
                                <p>Create photorealistic images and stunning artwork from text descriptions</p>
                            </div>
                            <div className={`card ${styles.featureCard}`}>
                                <div className={styles.featureIcon}>
                                    <Video size={28} />
                                </div>
                                <h3>Video Creation</h3>
                                <p>Generate dynamic videos with cutting-edge AI video models</p>
                            </div>
                            <div className={`card ${styles.featureCard}`}>
                                <div className={styles.featureIcon}>
                                    <Zap size={28} />
                                </div>
                                <h3>Multiple Models</h3>
                                <p>Access Gemini, Kling AI, Veo and more - all in one place</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className={styles.providers}>
                    <div className="container">
                        <h2 className={styles.sectionTitle}>Powered by leading AI</h2>
                        <div className={styles.providersList}>
                            <div className={styles.providerBadge}>Gemini</div>
                            <div className={styles.providerBadge}>Kling AI</div>
                            <div className={styles.providerBadge}>Veo 3.1</div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className={styles.footer}>
                <div className="container">
                    <p>© 2024 AI Arena. All rights reserved.</p>
                </div>
            </footer>
        </div>
    )
}
