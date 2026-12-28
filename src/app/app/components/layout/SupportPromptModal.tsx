'use client'

import { useEffect } from 'react'
import { Coffee, MessageSquareHeart } from 'lucide-react'
import { BsHeartFill, BsXLg } from 'react-icons/bs'
import Overlay from '../ui/Overlay'

interface SupportPromptModalProps {
    open: boolean
    onClose: () => void
    onOpenDonation: () => void
    onOpenFeedback: () => void
}

/**
 * Menentukan secara acak apakah modal ajakan dukungan muncul saat aplikasi dibuka.
 * Default chance: 0.35 (35%) per sesi buka halaman.
 */
export function shouldShowSupportPrompt(chance = 0.35): boolean {
    if (typeof window === 'undefined') return false
    const clampedChance = Math.min(1, Math.max(0, chance))
    return Math.random() < clampedChance
}

export default function SupportPromptModal({
    open,
    onClose,
    onOpenDonation,
    onOpenFeedback,
}: SupportPromptModalProps) {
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

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Dukung Duit.Gue"
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4"
        >
            <Overlay />
            <div className="absolute inset-x-0 top-0 h-[10vh] bg-linear-to-b from-blue-900 via-blue-900/50 to-transparent" />

            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm bg-white text-neutral-900 border border-blue-900 shadow-2xl overflow-hidden"
            >
                {/* Header */}
                <header className="bg-blue-900 text-white px-4 h-13 flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                        <BsHeartFill className="w-4 h-4 me-1 text-amber-400 shrink-0" />
                        <h2 className="text-sm font-semibold tracking-tight truncate">
                            Dukung Duit.Gue
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup modal dukungan"
                        className="p-1.5 -mr-1.5 text-white hover:text-white hover:bg-white/20 bg-white/10 border border-white/10 transition cursor-pointer"
                    >
                        <BsXLg className="w-4 h-4" />
                    </button>
                </header>

                {/* Konten */}
                <div className="p-4 space-y-4 text-xs sm:text-sm">
                    <div className="p-3 bg-neutral-50 border border-neutral-200 space-y-1.5">
                        <p className="font-semibold text-neutral-900">
                            Aplikasi ini terasa membantu?
                        </p>
                        <p className="text-xs leading-relaxed text-neutral-600">
                            <span className="font-mono italic font-bold text-blue-900">
                                Duit<span className="text-amber-500">.Gue</span>
                            </span>{' '}
                            dibuat gratis tanpa iklan.
                            Kalau aplikasinya berguna bisa kasih feedback atau donasi yagesya. 😉
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                        <button
                            type="button"
                            onClick={() => {
                                onClose()
                                onOpenDonation()
                            }}
                            className="flex items-center justify-center gap-2 py-2.5 px-3 bg-blue-900 hover:bg-blue-800 active:translate-y-px text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
                        >
                            <Coffee className="w-4 h-4 text-amber-400 shrink-0" />
                            <span>Donasi</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                onClose()
                                onOpenFeedback()
                            }}
                            className="flex items-center justify-center gap-2 py-2.5 px-3 bg-neutral-100 hover:bg-neutral-200 active:translate-y-px text-neutral-900 border border-neutral-300 text-xs sm:text-sm font-semibold transition cursor-pointer"
                        >
                            <MessageSquareHeart className="w-4 h-4 text-blue-900 shrink-0" />
                            <span>Feedback</span>
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full py-2 px-3 bg-neutral-200 hover:bg-neutral-300 text-neutral-800 text-xs font-semibold transition cursor-pointer"
                    >
                        Nanti Saja
                    </button>
                </div>
            </div>
        </div>
    )
}
