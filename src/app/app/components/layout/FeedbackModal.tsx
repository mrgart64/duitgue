'use client'

import { useState, useEffect, useRef } from 'react'
import Script from 'next/script'
import { BsChatHeartFill, BsXLg, BsStarFill, BsCheckCircleFill } from 'react-icons/bs'
import Overlay from '../ui/Overlay'

declare global {
    interface Window {
        turnstile?: {
            render: (
                container: HTMLElement,
                options: {
                    sitekey: string
                    callback?: (token: string) => void
                    'expired-callback'?: () => void
                    'error-callback'?: (code?: unknown) => void
                    theme?: 'light' | 'dark' | 'auto'
                }
            ) => string
            reset: (widgetId?: string) => void
            remove: (widgetId?: string) => void
        }
    }
}

export interface FeedbackSubmission {
    rating: number
    name: string
    description: string
    turnstileToken: string
    createdAt: string
}

interface FeedbackModalProps {
    open: boolean
    onClose: () => void
    onSubmit?: (submission: FeedbackSubmission) => Promise<void> | void
}

const RATING_LABELS: Record<number, string> = {
    1: 'Kurang banget',
    2: 'Kurang pas',
    3: 'Cukup oke',
    4: 'Bagus',
    5: 'Mantap banget',
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ''
const FEEDBACK_WORKER_URL = (process.env.NEXT_PUBLIC_FEEDBACK_WORKER_URL ?? '').replace(/\/$/, '')

export default function FeedbackModal({
    open,
    onClose,
    onSubmit,
}: FeedbackModalProps) {
    const [rating, setRating] = useState<number>(0)
    const [hoveredStar, setHoveredStar] = useState<number>(0)
    const [name, setName] = useState<string>('')
    const [description, setDescription] = useState<string>('')
    const [turnstileToken, setTurnstileToken] = useState<string>('')
    const [scriptReady, setScriptReady] = useState<boolean>(false)
    const [submitting, setSubmitting] = useState<boolean>(false)
    const [errorMsg, setErrorMsg] = useState<string>('')
    const [submitted, setSubmitted] = useState<boolean>(false)

    const turnstileContainerRef = useRef<HTMLDivElement | null>(null)
    const widgetIdRef = useRef<string | null>(null)

    useEffect(() => {
        if (!open) {
            setErrorMsg('')
            setSubmitted(false)
            setSubmitting(false)
            setHoveredStar(0)
            setTurnstileToken('')
            if (widgetIdRef.current && window.turnstile) {
                try {
                    window.turnstile.remove(widgetIdRef.current)
                } catch {
                    // abaikan error cleanup
                }
                widgetIdRef.current = null
            }
        }
    }, [open])

    useEffect(() => {
        if (!open || submitted) return

        if (!TURNSTILE_SITE_KEY) {
            setErrorMsg('NEXT_PUBLIC_TURNSTILE_SITE_KEY belum terbaca.')
            return
        }

        let cancelled = false
        let pollTimer: ReturnType<typeof setInterval> | null = null

        const mountWidget = () => {
            if (cancelled) return false
            const el = turnstileContainerRef.current
            const ts = window.turnstile
            if (!el || !ts) return false

            try {
                if (widgetIdRef.current) {
                    ts.remove(widgetIdRef.current)
                    widgetIdRef.current = null
                }
            } catch {
                widgetIdRef.current = null
            }

            widgetIdRef.current = ts.render(el, {
                sitekey: TURNSTILE_SITE_KEY,
                theme: 'light',
                callback: (token) => {
                    if (cancelled) return
                    setTurnstileToken(token)
                    setErrorMsg('')
                },
                'expired-callback': () => {
                    if (cancelled) return
                    setTurnstileToken('')
                    setErrorMsg('Verifikasi CAPTCHA kedaluwarsa, silakan ulangi.')
                },
                'error-callback': (code) => {
                    if (cancelled) return
                    console.error('Turnstile error:', code)
                    setTurnstileToken('')
                    setErrorMsg(
                        `Gagal memuat CAPTCHA Cloudflare${code ? ` (${String(code)})` : ''}.`
                    )
                },
            })

            return true
        }

        if (!mountWidget()) {
            pollTimer = setInterval(() => {
                if (mountWidget() && pollTimer) {
                    clearInterval(pollTimer)
                    pollTimer = null
                }
            }, 150)
        }

        return () => {
            cancelled = true
            if (pollTimer) clearInterval(pollTimer)
            if (widgetIdRef.current && window.turnstile) {
                try {
                    window.turnstile.remove(widgetIdRef.current)
                } catch {
                    // abaikan error cleanup
                }
                widgetIdRef.current = null
            }
        }
    }, [open, submitted, scriptReady])

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
        }

        if (open) {
            window.addEventListener('keydown', handleKeyDown)
        }

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [open, onClose])

    if (!open) return null

    const activeStar = hoveredStar || rating

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (rating < 1) {
            setErrorMsg('Rating bintang wajib dipilih.')
            return
        }

        if (!name.trim()) {
            setErrorMsg('Nama wajib diisi.')
            return
        }

        if (!description.trim()) {
            setErrorMsg('Deskripsi feedback wajib diisi.')
            return
        }

        if (!turnstileToken) {
            setErrorMsg('Silakan selesaikan verifikasi CAPTCHA terlebih dahulu.')
            return
        }

        if (!FEEDBACK_WORKER_URL) {
            setErrorMsg('URL server feedback belum dikonfigurasi.')
            return
        }

        const submission: FeedbackSubmission = {
            rating,
            name: name.trim(),
            description: description.trim(),
            turnstileToken,
            createdAt: new Date().toISOString(),
        }

        try {
            setSubmitting(true)
            setErrorMsg('')

            const res = await fetch(`${FEEDBACK_WORKER_URL}/api/v1/sendmessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    origin: window.location.origin,
                    data: submission,
                }),
            })

            const result = (await res.json().catch(() => ({}))) as {
                ok?: boolean
                error?: string
            }

            if (!res.ok || result.ok === false) {
                throw new Error(result.error || 'Gagal mengirim feedback.')
            }

            await onSubmit?.(submission)

            setSubmitted(true)
            setRating(0)
            setName('')
            setDescription('')
            setTurnstileToken('')
        } catch (err) {
            const message =
                err instanceof Error ? err.message : 'Gagal mengirim feedback.'
            setErrorMsg(message)

            if (widgetIdRef.current && window.turnstile) {
                try {
                    window.turnstile.reset(widgetIdRef.current)
                } catch {
                    // abaikan error reset
                }
            }
            setTurnstileToken('')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <>
            <Script
                src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
                strategy="afterInteractive"
                onLoad={() => setScriptReady(true)}
            />

            <div
                role="dialog"
                aria-modal="true"
                aria-label="Kirim Feedback"
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4"
            >
                <div className="absolute inset-0" onClick={onClose} />
                <Overlay />

                <div className="relative z-10 w-full max-w-sm bg-white text-neutral-900 border border-blue-900 shadow-2xl overflow-hidden">
                    {/* Header */}
                    <header className="bg-blue-900 text-white px-4 h-13 flex items-center justify-between">
                        <div className="flex items-center gap-2 min-w-0">
                            <BsChatHeartFill className="w-5 h-5 me-1 text-white shrink-0" />
                            <h2 className="text-sm font-semibold tracking-tight truncate">
                                Feedback
                            </h2>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup modal feedback"
                            className="p-1.5 -mr-1.5 text-white hover:text-white hover:bg-white/20 bg-white/10 border border-white/10 transition cursor-pointer"
                        >
                            <BsXLg className="w-4 h-4" />
                        </button>
                    </header>

                    {/* Konten */}
                    <div className="p-4 text-xs sm:text-sm">
                        {submitted ? (
                            <div className="py-4 text-center space-y-3">
                                <BsCheckCircleFill className="w-9 h-9 text-blue-900 mx-auto" />
                                <div className="space-y-1">
                                    <p className="text-sm font-bold text-neutral-900">
                                        Feedback terkirim
                                    </p>
                                    <p className="text-xs text-neutral-500 leading-relaxed">
                                        Terima kasih sudah memberikan rating dan saran untuk aplikasi ini.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="w-full py-2.5 px-3 bg-blue-900 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
                                >
                                    Selesai
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2 text-center">
                                    <p className="text-xs text-neutral-600 leading-relaxed">
                                        Beri rating dan ceritakan pengalaman, saran fitur, atau kendala yang kamu temui.
                                    </p>

                                    <div
                                        role="radiogroup"
                                        aria-label="Rating 1 sampai 5 bintang"
                                        className="flex items-center justify-center gap-1 pt-1"
                                    >
                                        {[1, 2, 3, 4, 5].map((starValue) => {
                                            const isFilled = starValue <= activeStar
                                            return (
                                                <button
                                                    key={starValue}
                                                    type="button"
                                                    onClick={() => {
                                                        setRating(starValue)
                                                        if (errorMsg) setErrorMsg('')
                                                    }}
                                                    onMouseEnter={() => setHoveredStar(starValue)}
                                                    onMouseLeave={() => setHoveredStar(0)}
                                                    aria-label={`${starValue} bintang`}
                                                    className="p-1.5 hover:bg-amber-50 transition cursor-pointer"
                                                >
                                                    <BsStarFill
                                                        className={`w-6 h-6 transition ${isFilled
                                                            ? 'text-amber-400'
                                                            : 'text-neutral-300'
                                                            }`}
                                                    />
                                                </button>
                                            )
                                        })}
                                    </div>

                                    <p className="text-[11px] font-mono font-semibold text-neutral-600">
                                        {rating}/5 — {RATING_LABELS[rating] ?? 'Belum dipilih'}
                                    </p>
                                </div>

                                <div className="space-y-1">
                                    <label className="block text-[11px] font-semibold text-neutral-600">
                                        Nama
                                    </label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => {
                                            setName(e.target.value)
                                            if (errorMsg) setErrorMsg('')
                                        }}
                                        placeholder="Nama kamu"
                                        className="w-full px-3 py-2 border border-neutral-300 focus:border-blue-900 bg-white text-xs sm:text-sm text-neutral-900 outline-none transition"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="block text-[11px] font-semibold text-neutral-600">
                                        Deskripsi
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={description}
                                        onChange={(e) => {
                                            setDescription(e.target.value)
                                            if (errorMsg) setErrorMsg('')
                                        }}
                                        placeholder="Tulis kritik, saran, atau catatan feedback..."
                                        className="w-full px-3 py-2 border border-neutral-300 focus:border-blue-900 bg-white text-xs sm:text-sm text-neutral-900 outline-none resize-none transition"
                                    />
                                </div>

                                {/* Cloudflare Turnstile */}
                                <div className="flex flex-col items-center justify-center min-h-[65px] overflow-x-auto">
                                    {!TURNSTILE_SITE_KEY ? (
                                        <p className="text-[11px] font-mono text-rose-600">
                                            NEXT_PUBLIC_TURNSTILE_SITE_KEY kosong
                                        </p>
                                    ) : (
                                        <div ref={turnstileContainerRef} />
                                    )}
                                </div>

                                {errorMsg && (
                                    <p className="text-xs font-medium text-rose-600">
                                        {errorMsg}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full py-2.5 px-3 bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
                                >
                                    {submitting ? 'Mengirim...' : 'Kirim Feedback'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}
