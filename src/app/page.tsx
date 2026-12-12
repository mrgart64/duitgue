'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    Wallet,
    ShieldCheck,
    Calculator,
    PieChart,
    QrCode,
    ArrowRight,
    HardDrive,
    Sparkles,
    Download,
    CheckCircle2,
    ChevronDownIcon,
} from 'lucide-react'
import { BsWalletFill, BsHeartFill, BsBadgeAdFill, BsPieChartFill, BsFileBarGraphFill, BsChevronCompactRight, BsChevronDoubleRight, BsFillRocketTakeoffFill, BsEnvelopeAtFill, BsEnvelopeFill } from 'react-icons/bs'
import DonationModal from './app/components/layout/DonationModal'
import FeedbackModal from './app/components/layout/FeedbackModal'
import AboutModal from './app/components/layout/AboutModal'
import Footer from './components/Footer'
import { HiChevronDoubleRight } from 'react-icons/hi2'
import { FaChevronCircleDown, FaWallet } from 'react-icons/fa'
import { FaChevronRight } from 'react-icons/fa6'
import { CgChevronDoubleRightR } from 'react-icons/cg'
import { HiOutlineChevronDoubleRight } from 'react-icons/hi'
import { PiSparkleFill } from 'react-icons/pi'

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>
    userChoice: Promise<{
        outcome: 'accepted' | 'dismissed'
        platform: string
    }>
}

const FEATURES = [
    {
        icon: BsPieChartFill,
        title: 'Analisis Keuangan',
        desc: 'Analisis kategori pengeluaran terbanyak untuk evaluasi dan juga dilengkapi dengan visualisasi data.',
    },
    {
        icon: BsBadgeAdFill,
        title: 'Tanpa Iklan Mengganggu',
        desc: 'Aplikasi Duit.Gue tidak memiliki iklan agar pengguna tetap konsisten mencatat pengeluaran tanpa terganggu dengan iklan yang menghambat disiplin.',
    },
    {
        icon: BsFileBarGraphFill,
        title: 'Cetak Laporan Keuangan',
        desc: 'Ekspor laporan keuangan dalam bentuk PDF atau Excel (xlsx).',
    },
    {
        icon: FaWallet,
        title: 'Catatan Multi-Wallet',
        desc: 'Pisahkan catatan dana harian, tabungan, atau proyek tertentu secara teratur.',
    },
    {
        icon: BsFillRocketTakeoffFill,
        title: 'Akses Cepat',
        desc: 'Aplikasi dapat diinstal tanpa perlu membuka playstore dan dapat dibuka dengan cepat setelah diinstal tanpa perlu membuka browser.',
    },

]

export default function LandingPage() {
    const [donationOpen, setDonationOpen] = useState(false)
    const [feedbackOpen, setFeedbackOpen] = useState(false)
    const [aboutOpen, setAboutOpen] = useState(false)
    const [mounted, setMounted] = useState(false)

    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
    const [isStandalone, setIsStandalone] = useState(false)
    const [isIos, setIsIos] = useState(false)
    const [installHint, setInstallHint] = useState('')
    const [installing, setInstalling] = useState(false)

    useEffect(() => {
        setMounted(true)

        if (typeof window === 'undefined') return

        const checkStandalone = () => {
            const standaloneMatch = window.matchMedia('(display-mode: standalone)').matches
            const iosStandalone = Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
            setIsStandalone(standaloneMatch || iosStandalone)
        }

        checkStandalone()

        const ua = window.navigator.userAgent.toLowerCase()
        setIsIos(/iphone|ipad|ipod/.test(ua))

        const handleBeforeInstallPrompt = (e: Event) => {
            e.preventDefault()
            setDeferredPrompt(e as BeforeInstallPromptEvent)
            setInstallHint('')
        }

        const handleAppInstalled = () => {
            setDeferredPrompt(null)
            setIsStandalone(true)
            setInstallHint('Duit.Gue berhasil diinstal ke perangkat.')
        }

        const mediaQuery = window.matchMedia('(display-mode: standalone)')
        mediaQuery.addEventListener('change', checkStandalone)
        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
        window.addEventListener('appinstalled', handleAppInstalled)

        return () => {
            mediaQuery.removeEventListener('change', checkStandalone)
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
            window.removeEventListener('appinstalled', handleAppInstalled)
        }
    }, [])

    const handleInstallPwa = async () => {
        if (isStandalone) {
            setInstallHint('Aplikasi sudah terpasang di perangkat ini.')
            return
        }

        if (deferredPrompt) {
            try {
                setInstalling(true)
                await deferredPrompt.prompt()
                const choice = await deferredPrompt.userChoice
                if (choice.outcome === 'accepted') {
                    setInstallHint('Instalasi dimulai. Cek layar utama atau menu aplikasi kamu.')
                } else {
                    setInstallHint('Instalasi dibatalkan. Kamu tetap bisa menginstalnya kapan saja.')
                }
            } finally {
                setDeferredPrompt(null)
                setInstalling(false)
            }
            return
        }

        if (isIos) {
            setInstallHint('Di Safari iOS: ketuk ikon Bagikan (Share) lalu pilih "Add to Home Screen".')
            return
        }

        setInstallHint('Gunakan menu browser (ikon titik tiga / Install App) untuk menambahkan ke layar utama.')
    }

    return (
        <div className="min-h-dvh flex flex-col bg-white text-neutral-900 selection:bg-blue-900 selection:text-white">
            {/* Top Navbar */}
            <header className="sticky top-0 z-30 bg-blue-900 text-white border-b border-blue-950">
                <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
                    <Link href="/" className="flex items-center gap-2 shrink-0">
                        {/* <BsWalletFill className="w-5 h-5 text-amber-400" /> */}
                        <span className="font-mono italic font-bold text-xl tracking-tight">
                            Duit<span className="text-amber-400">.Gue</span>
                        </span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-blue-100">
                        <a href="#fitur" className="hover:text-white transition">
                            Fitur
                        </a>
                        <a href="#cara-kerja" className="hover:text-white transition">
                            Cara Kerja
                        </a>
                        <button
                            type="button"
                            onClick={() => setAboutOpen(true)}
                            className="hover:text-white transition cursor-pointer"
                        >
                            Tentang
                        </button>
                        <button
                            type="button"
                            onClick={() => setFeedbackOpen(true)}
                            className="hover:text-white transition cursor-pointer"
                        >
                            Feedback
                        </button>
                    </nav>

                    <div className="flex items-center gap-2">
                        {/* <button
                            type="button"
                            onClick={() => setDonationOpen(true)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/15 text-white transition cursor-pointer"
                        >
                            <BsHeartFill className="w-3.5 h-3.5 text-amber-400" />
                            <span>Donasi</span>
                        </button> */}

                        <button
                            type="button"
                            onClick={handleInstallPwa}
                            disabled={installing}
                            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2 bg-white/10 hover:bg-white/15 active:translate-y-px border border-white/20 text-white text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-70"
                        >
                            {isStandalone ? (
                                <>
                                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                                    <span>Aplikasi Terpasang</span>
                                </>
                            ) : (
                                <>
                                    <Download className="w-4 h-4 text-amber-400 shrink-0" />
                                    <span>{installing ? 'Memasang...' : 'Pasang Aplikasi'}</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <main className="flex-1">
                <section className="bg-blue-900 text-white border-b border-neutral-200">
                    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-20 grid lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center">
                        <div className="space-y-5">
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 border border-white/15 text-[11px] font-semibold text-blue-100">
                                <PiSparkleFill className="w-3.5 h-3.5 text-amber-400" />
                                <span>Gratis • Tanpa Iklan</span>
                            </div>

                            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12]">
                                Mau catat pengeluaran tapi terganggu{' '}
                                <span className="text-amber-400">iklan?</span>
                            </h1>

                            <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed max-w-xl">
                                Pakai saja aplikasi{' '}
                                <span className="font-mono italic font-bold text-white">
                                    Duit<span className="text-amber-400">.Gue</span>!
                                </span>{' '} untuk catat pengeluaran harian kamu tanpa terganggu iklan. Bisa langusng pakai atau install!
                            </p>

                            <div className="grid sm:grid-cols-2 gap-3 pt-1 max-w-lg">


                                <button
                                    type="button"
                                    onClick={handleInstallPwa}
                                    disabled={installing}
                                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-amber-400 hover:bg-amber-300 active:translate-y-px text-neutral-950 text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-70"
                                >
                                    {isStandalone ? (
                                        <>
                                            <CheckCircle2 className="w-4 h-4 text-neutral-950 shrink-0" />
                                            <span>Aplikasi Terpasang</span>
                                        </>
                                    ) : (
                                        <>
                                            <Download className="w-4 h-4 text-neutral-950 shrink-0" />
                                            <span>{installing ? 'Memasang...' : 'Pasang Aplikasi'}</span>
                                        </>
                                    )}
                                </button>

                                <Link
                                    href="/app"
                                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-white/10 hover:bg-white/15 active:translate-y-px text-white border border-white/20 text-xs sm:text-sm font-bold transition"
                                >
                                    <span>Mulai Catat</span>
                                    <ArrowRight className="w-6 h-6 text-amber-400" />
                                </Link>
                            </div>

                            {installHint && (
                                <p className="text-xs text-amber-300 bg-blue-950/60 border border-white/15 px-3 py-2 max-w-lg">
                                    {installHint}
                                </p>
                            )}

                            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/15 max-w-md text-xs hidden">
                                <div>
                                    <p className="font-bold text-base sm:text-lg text-white tabular-nums">100%</p>
                                    <p className="text-blue-200 text-[11px]">Lokal di Browser</p>
                                </div>
                                <div>
                                    <p className="font-bold text-base sm:text-lg text-white tabular-nums">0</p>
                                    <p className="text-blue-200 text-[11px]">Banner Iklan</p>
                                </div>
                                <div>
                                    <p className="font-bold text-base sm:text-lg text-amber-400 tabular-nums">QRIS</p>
                                    <p className="text-blue-200 text-[11px]">Cash & Transfer</p>
                                </div>
                            </div>
                        </div>

                        {/* Preview Kartu Ringkasan */}
                        <div className="bg-white text-neutral-900 border border-blue-950 shadow-2xl overflow-hidden hidden">
                            <div className="bg-neutral-900 text-white px-4 py-3 flex items-center justify-between border-b border-neutral-800">
                                <span className="text-xs font-semibold tracking-tight">
                                    Ringkasan Dompet Aktif
                                </span>
                                <span className="text-[11px] font-mono px-2 py-0.5 bg-blue-900 text-blue-100 border border-blue-700">
                                    LOCAL STORAGE
                                </span>
                            </div>

                            <div className="p-4 sm:p-5 space-y-4">
                                <div className="p-3.5 bg-neutral-50 border border-neutral-200">
                                    <p className="text-[11px] font-semibold text-neutral-500">
                                        Saldo Tersedia
                                    </p>
                                    <p className="text-2xl sm:text-3xl font-bold text-neutral-900 tabular-nums mt-0.5">
                                        Rp 1.250.000
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-neutral-200 text-xs">
                                        <div>
                                            <span className="text-[11px] text-neutral-500 block">Pemasukan</span>
                                            <span className="font-bold text-blue-900 tabular-nums">+Rp 1.800.000</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-neutral-500 block">Pengeluaran</span>
                                            <span className="font-bold text-neutral-800 tabular-nums">-Rp 550.000</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2 text-xs">
                                    <div className="flex items-center justify-between py-2 px-3 border border-neutral-200 bg-white">
                                        <div>
                                            <p className="font-semibold text-neutral-900">Makan Siang</p>
                                            <p className="text-[11px] text-neutral-500">Makanan & Minuman • QRIS</p>
                                        </div>
                                        <span className="font-bold text-neutral-900 tabular-nums">-Rp 22.000</span>
                                    </div>

                                    <div className="flex items-center justify-between py-2 px-3 border border-neutral-200 bg-white">
                                        <div>
                                            <p className="font-semibold text-neutral-900">Bensin Harian</p>
                                            <p className="text-[11px] text-neutral-500">Transportasi • Cash</p>
                                        </div>
                                        <span className="font-bold text-neutral-900 tabular-nums">-Rp 35.000</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-1 text-[11px] text-neutral-500">
                                    <span className="inline-flex items-center gap-1.5">
                                        <ShieldCheck className="w-3.5 h-3.5 text-blue-900" />
                                        <span>Data tidak dikirim ke cloud pihak ketiga</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-semibold text-blue-900">
                                        <QrCode className="w-3.5 h-3.5" />
                                        <span>QRIS Ready</span>
                                    </span>
                                </div>

                                <Link
                                    href="/app"
                                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold transition"
                                >
                                    <span>Masuk ke Aplikasi</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Fitur Utama */}
                <section id="fitur" className="max-w-6xl mx-auto px-4 py-14 sm:py-16">
                    <div className="max-w-xl mb-8 space-y-1.5">
                        <p className="text-xs font-bold uppercase tracking-wider text-blue-900">
                            Fitur Utama
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
                            Dibuat untuk pencatatan cepat setiap hari
                        </h2>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {FEATURES.map((item) => {
                            const Icon = item.icon
                            return (
                                <div
                                    key={item.title}
                                    className="p-4 bg-white border border-neutral-200 hover:border-blue-900 transition space-y-2.5"
                                >
                                    <div className='inline-flex items-center gap-4'>
                                        <div className="w-9 h-9 bg-blue-900 text-white flex items-center justify-center">
                                            <Icon className="w-4 h-4 text-white" />
                                        </div>
                                        <h3 className="text-sm font-bold text-blue-900">
                                            {item.title}
                                        </h3>
                                    </div>
                                    <p className="text-xs leading-relaxed text-neutral-600">
                                        {item.desc}
                                    </p>
                                </div>
                            )
                        })}
                    </div>
                </section>

                {/* Cara Kerja */}
                <section id="cara-kerja" className="bg-neutral-50 border-y border-neutral-200">
                    <div className="max-w-6xl mx-auto px-4 py-14 sm:py-16">
                        <div className="max-w-xl mb-8 space-y-1.5">
                            <p className="text-xs font-bold uppercase tracking-wider text-blue-900">
                                Cara Kerja
                            </p>
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
                                Tiga langkah mulai mencatat
                            </h2>
                        </div>

                        <div className="grid md:grid-cols-3 gap-4">
                            <div className="p-5 bg-white border border-neutral-200 space-y-2">
                                <span className="text-xs font-mono font-bold text-amber-500">01</span>
                                <h3 className="text-sm font-bold text-neutral-900">Buat Wallet</h3>
                                <p className="text-xs leading-relaxed text-neutral-600">
                                    Tentukan nama dompet, saldo awal opsional, serta metode pembayaran utama.
                                </p>
                            </div>

                            <div className="p-5 bg-white border border-neutral-200 space-y-2">
                                <span className="text-xs font-mono font-bold text-amber-500">02</span>
                                <h3 className="text-sm font-bold text-neutral-900">Input Transaksi</h3>
                                <p className="text-xs leading-relaxed text-neutral-600">
                                    Catat pemasukan dan pengeluaran dengan kategori dan metode QRIS, Cash, atau Transfer.
                                </p>
                            </div>

                            <div className="p-5 bg-white border border-neutral-200 space-y-2">
                                <span className="text-xs font-mono font-bold text-amber-500">03</span>
                                <h3 className="text-sm font-bold text-neutral-900">Evaluasi & Backup</h3>
                                <p className="text-xs leading-relaxed text-neutral-600">
                                    Cek ringkasan analitik kapan saja dan kelola data langsung di penyimpanan lokal.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA Penutup */}
                <section className="max-w-6xl mx-auto px-4 py-14">
                    <div className="p-6 sm:p-8 bg-blue-900 text-white border border-blue-950 grid md:grid-cols-[1fr_auto] items-center gap-5">
                        <div className="space-y-1">
                            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                                Siap merapikan catatan keuanganmu?
                            </h2>
                            <p className="text-xs sm:text-sm text-blue-100">
                                Buka aplikasi langsung di browser atau instal sebagai PWA agar akses lebih cepat.
                            </p>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-2.5 w-full md:w-auto">
                            <button
                                type="button"
                                onClick={handleInstallPwa}
                                disabled={installing}
                                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-amber-400 hover:bg-amber-300 active:translate-y-px text-neutral-950 text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-70"
                            >
                                {isStandalone ? (
                                    <>
                                        <CheckCircle2 className="w-4 h-4 text-neutral-950 shrink-0" />
                                        <span>Aplikasi Terpasang</span>
                                    </>
                                ) : (
                                    <>
                                        <Download className="w-4 h-4 text-neutral-950 shrink-0" />
                                        <span>{installing ? 'Memasang...' : 'Pasang Aplikasi'}</span>
                                    </>
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => setFeedbackOpen(true)}
                                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
                            >
                                <BsEnvelopeFill className="w-3.5 h-3.5 text-amber-400" />
                                <span>Kirim Feedback</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setDonationOpen(true)}
                                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
                            >
                                <BsHeartFill className="w-3.5 h-3.5 text-amber-400" />
                                <span>Berikan Donasi</span>
                            </button>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <Footer />

            <DonationModal open={donationOpen} onClose={() => setDonationOpen(false)} />
            <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
            <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
        </div>
    )
}