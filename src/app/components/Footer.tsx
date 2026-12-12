'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Phone, CameraIcon, Globe } from 'lucide-react'

interface FooterProps {
    onOpenAbout?: () => void
    onOpenFeedback?: () => void
    onOpenDonation?: () => void
    year?: number
}

export default function Footer({
    onOpenAbout,
    onOpenFeedback,
    onOpenDonation,
    year,
}: FooterProps) {
    const [currentYear, setCurrentYear] = useState<number | null>(year ?? null)

    useEffect(() => {
        if (typeof year === 'number') {
            setCurrentYear(year)
            return
        }
        setCurrentYear(new Date().getFullYear())
    }, [year])

    const navigationLinks: { label: string; href: string }[] = []

    const contactInfo = [
        {
            label: 'WhatsApp',
            value: '+62 822-1150-9216',
            href: 'https://wa.me/6282211509216',
            icon: Phone,
        },
        {
            label: 'Instagram',
            value: '@mrgart64',
            href: 'https://instagram.com/mrgart64',
            icon: CameraIcon,
        },
        {
            label: 'Website',
            value: 'gart.basis64.com',
            href: 'https://gart.basis64.com',
            icon: Globe,
        },
    ]

    return (
        <footer className="w-full mt-12">
            <div className="bg-white border-t border-neutral-300 shadow-2xs overflow-hidden">
                <div className="border-b border-neutral-200 bg-neutral-50/70 px-6 py-3.5 flex items-center justify-center">
                    <div className="max-w-7xl mx-auto">
                        <span className="font-mono text-xs sm:text-sm text-neutral-600 flex items-center justify-center gap-1.5">
                            <span className="font-mono italic font-bold text-blue-900">
                                Duit<span className="text-amber-500">.Gue</span>
                            </span>
                            <span>by</span>
                            <span className="font-bold text-neutral-900">BASIS-64</span>
                        </span>
                    </div>
                </div>

                {/* Konten Utama Footer */}
                <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start md:items-center max-w-7xl mx-auto">
                    {/* KOLOM KIRI: Logo & Sub-judul */}
                    <div className="md:col-span-5 flex items-center gap-4">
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

                    {/* KOLOM TENGAH/KANAN: Informasi Kontak */}
                    <div className="md:col-span-7 flex flex-wrap md:justify-end gap-5 sm:gap-6 text-xs sm:text-sm">
                        {contactInfo.map((contact) => {
                            const Icon = contact.icon
                            return (
                                <a
                                    key={contact.label}
                                    href={contact.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2.5 text-neutral-600 hover:text-blue-900 transition-colors duration-200 group"
                                >
                                    <div className="p-2 bg-neutral-100 border border-neutral-200 group-hover:bg-blue-900 group-hover:border-blue-900 text-neutral-600 group-hover:text-amber-400 transition-colors">
                                        <Icon className="w-4 h-4" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                                            {contact.label}
                                        </span>
                                        <span className="font-medium text-neutral-800 group-hover:text-blue-900">
                                            {contact.value}
                                        </span>
                                    </div>
                                </a>
                            )
                        })}
                    </div>

                    {/* Navigasi Tambahan */}
                    {(navigationLinks.length > 0 ||
                        onOpenAbout ||
                        onOpenFeedback ||
                        onOpenDonation) && (
                            <div className="md:col-span-12 flex flex-wrap justify-start md:justify-end gap-x-6 gap-y-2 border-t border-neutral-200 pt-4 text-xs sm:text-sm font-medium text-neutral-500">
                                {navigationLinks.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className="hover:text-blue-900 transition-colors duration-200"
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                                {onOpenAbout && (
                                    <button
                                        type="button"
                                        onClick={onOpenAbout}
                                        className="hover:text-blue-900 transition-colors duration-200 cursor-pointer"
                                    >
                                        Tentang
                                    </button>
                                )}
                                {onOpenFeedback && (
                                    <button
                                        type="button"
                                        onClick={onOpenFeedback}
                                        className="hover:text-blue-900 transition-colors duration-200 cursor-pointer"
                                    >
                                        Feedback
                                    </button>
                                )}
                                {onOpenDonation && (
                                    <button
                                        type="button"
                                        onClick={onOpenDonation}
                                        className="hover:text-blue-900 transition-colors duration-200 cursor-pointer"
                                    >
                                        Donasi
                                    </button>
                                )}
                            </div>
                        )}
                </div>

                {/* Baris Hak Cipta Paling Bawah */}
                <div className="border-t border-neutral-200 bg-neutral-50/70 px-6 sm:px-8 py-4">
                    <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
                        <p
                            suppressHydrationWarning
                            className="text-[11px] text-neutral-500 text-center sm:text-left"
                        >
                            &copy; {currentYear ?? ''}{' '}
                            <span className="font-semibold text-neutral-700">BASIS-64</span>. Hak Cipta Dilindungi.
                        </p>
                        <p className="text-[11px] text-neutral-400">
                            Built with Next.js & Tailwind CSS
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    )
}
