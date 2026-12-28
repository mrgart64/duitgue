'use client'

import { useEffect, useState } from 'react'
import { BsQrCode, BsXLg, BsClipboard, BsCheckLg, BsDownload } from 'react-icons/bs'

interface DonationModalProps {
    open: boolean
    onClose: () => void
    qrisSrc?: string
    qrisNms?: string
}

function getDownloadFileName(src: string): string {
    const cleanPath = src.split('?')[0].split('#')[0]
    const rawName = cleanPath.split('/').pop() || 'qris-donasi.webp'
    return rawName.includes('.') ? rawName : `${rawName}.webp`
}

export default function DonationModal({
    open,
    onClose,
    qrisSrc = '/images/qris.webp',
    qrisNms = 'ID1020304050607',
}: DonationModalProps) {
    const [copied, setCopied] = useState(false)
    const [downloading, setDownloading] = useState(false)

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
        }

        if (open) {
            document.body.style.overflow = 'hidden'
            window.addEventListener('keydown', handleKeyDown)
        }

        return () => {
            document.body.style.overflow = 'unset'
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [open, onClose])

    if (!open) return null

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(qrisNms)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch {
            setCopied(false)
        }
    }

    const handleDownloadQris = async () => {
        if (downloading) return
        setDownloading(true)
        const fileName = getDownloadFileName(qrisSrc)

        try {
            const response = await fetch(qrisSrc)
            if (!response.ok) throw new Error('Gagal mengambil gambar QRIS')
            const blob = await response.blob()
            const objectUrl = URL.createObjectURL(blob)

            const anchor = document.createElement('a')
            anchor.href = objectUrl
            anchor.download = fileName
            document.body.appendChild(anchor)
            anchor.click()
            anchor.remove()

            setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
        } catch {
            const anchor = document.createElement('a')
            anchor.href = qrisSrc
            anchor.download = fileName
            document.body.appendChild(anchor)
            anchor.click()
            anchor.remove()
        } finally {
            setDownloading(false)
        }
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Donasi via QRIS"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]"
        >
            <div className="absolute inset-0" onClick={onClose} />
            <div className="absolute inset-x-0 top-0 h-[10vh] bg-linear-to-b from-blue-900 via-blue-900/50 to-transparent" />

            <div className="relative z-10 w-full max-w-sm bg-white text-neutral-900 border border-blue-900 shadow-2xl overflow-hidden">
                {/* Header */}
                <header className="bg-blue-900 text-white px-4 h-13 flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                        <BsQrCode className="w-5 h-5 me-1 text-white shrink-0" />
                        <h2 className="text-sm font-semibold tracking-tight truncate">
                            Donasi via QRIS
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup modal donasi"
                        className="p-1.5 -mr-1.5 text-white hover:text-white hover:bg-white/20 bg-white/10 border border-white/10 transition cursor-pointer"
                    >
                        <BsXLg className="w-4 h-4" />
                    </button>
                </header>

                {/* Konten */}
                <div className="p-4 space-y-4 text-center text-xs sm:text-sm text-neutral-700">
                    <p className="text-neutral-600 leading-relaxed">
                        Dukung aplikasi ini melalui QRIS berikut agar Duit.Gue tetap gratis dan tanpa iklan.<br />(pertalite buat admin 😉)
                    </p>

                    <div className="inline-block p-1.5 bg-white border border-neutral-200">
                        <img
                            src={qrisSrc}
                            alt="QRIS Donasi"
                            width={240}
                            height={300}
                            className="object-contain mx-auto"
                            loading="eager"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={handleDownloadQris}
                        disabled={downloading}
                        className="w-full py-2.5 px-3 bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                        <BsDownload className="w-4 h-4 shrink-0" />
                        <span>{downloading ? 'Mengunduh QRIS...' : 'Download QRIS'}</span>
                    </button>

                    <p className="text-[11px] text-neutral-500">
                        Terima kasih banyak atas dukunganmu untuk pengembangan aplikasi ini! 🙌
                    </p>
                </div>
            </div>
        </div>
    )
}