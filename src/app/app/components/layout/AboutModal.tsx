'use client'

import { useEffect } from 'react'
import { X, Info, InfoIcon } from 'lucide-react'
import { BsInfoCircleFill, BsX, BsXLg, BsXSquareFill } from 'react-icons/bs'
import Overlay from '../ui/Overlay'

interface AboutModalProps {
    open: boolean
    onClose: () => void
    appName?: string
    version?: string
    author?: string
}

export default function AboutModal({
    open,
    onClose,
    appName = 'Duit.Gue',
    version = 'v1.0.0',
    author = 'BASIS-64',
}: AboutModalProps) {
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

    const [prefix, suffix] = appName.includes('.')
        ? [
            appName.split('.')[0],
            `.${appName.split('.').slice(1).join('.')}`,
        ]
        : [appName, '']

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Tentang Aplikasi"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4"
        >
            <Overlay />
            <div className="absolute inset-0" onClick={onClose} />

            <div className="relative z-10 w-full max-w-sm bg-white text-neutral-900 border border-blue-900 shadow-2xl overflow-hidden">
                {/* Header */}
                <header className="bg-blue-900 text-white px-4 h-13 flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                        <BsInfoCircleFill className="w-6 h-6 me-2 text-white shrink-0" />
                        <h2 className="text-sm font-semibold tracking-tight truncate">
                            Tentang Duit.Gue
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup modal about"
                        className="p-1.5 -mr-1.5 text-white hover:text-white hover:bg-white/20 bg-white/10 border border-white/10 transition cursor-pointer"
                    >
                        <BsXLg className="w-4 h-4" />
                    </button>
                </header>

                {/* Konten */}
                <div className="p-4 space-y-4 text-xs sm:text-sm text-neutral-700 leading-relaxed">
                    <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                            <p className="font-mono font-bold text-lg italic text-blue-900">
                                {prefix}
                                {suffix && (
                                    <span className="text-amber-500 font-extrabold">
                                        {suffix}
                                    </span>
                                )}
                            </p>
                            <span className="px-2 py-0.5 bg-neutral-100 border border-neutral-200 font-mono text-[11px] font-semibold text-neutral-700">
                                {version}
                            </span>
                        </div>
                        <p className="text-xs text-neutral-500">
                            Catatan pemasukan, pengeluaran, dan dompet harian
                        </p>
                    </div>

                    <p>
                        Duit.Gue dapat mencatat uang masuk dan keluar, memisahkan beberapa dompet, menganalisis ke mana pengeluaran paling banyak terpakai, semuanya dapat dilakukan dengan cepat tanpa bayar ataupun iklan brayyyy, btw jangan lupa donate yagesya.
                    </p>

                    <div className="md:col-span-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="shrink-0 w-14 h-14 bg-neutral-50 border border-neutral-200 flex items-center justify-center">
                                <img
                                    src="/images/bs64.webp"
                                    alt="Logo BASIS-64"
                                    width={128}
                                    height={128}
                                    className="w-11 h-11 object-contain"
                                />
                            </div>

                            <div className="flex flex-col">
                                <span className="text-xl font-extrabold text-neutral-900 tracking-wider leading-none uppercase">
                                    BASIS-64
                                </span>
                                <span className="text-[10px] font-bold text-neutral-400 tracking-[0.15em] uppercase mt-1.5 leading-none">
                                    BUSINESS & DEVELOPMENT
                                </span>
                            </div>
                        </div>

                        <a
                            href="https://gart.basis64.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold tracking-wider uppercase text-white bg-neutral-900 hover:bg-neutral-800 transition-colors shrink-0"
                        >
                            Kunjungi
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                className="w-3.5 h-3.5"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M5.22 14.78a.75.75 0 0 0 1.06 0l7.22-7.22v5.69a.75.75 0 0 0 1.5 0v-7.5a.75.75 0 0 0-.75-.75h-7.5a.75.75 0 0 0 0 1.5h5.69l-7.22 7.22a.75.75 0 0 0 0 1.06Z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        </a>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full py-2.5 px-3 bg-blue-900 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    )
}
