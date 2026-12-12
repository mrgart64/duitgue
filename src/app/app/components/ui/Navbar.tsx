'use client'

import { useState, useRef, useEffect } from 'react'
import {
    Wallet,
    ChevronDown,
    Plus,
    Download,
    Upload,
    Check,
    Settings2,
} from 'lucide-react'

export interface WalletItem {
    id: string
    name: string
}

interface NavbarProps {
    wallets?: WalletItem[]
    selectedWalletId?: string | null
    onSelectWallet?: (id: string) => void
    onOpenCreateWallet?: () => void
    onOpenManageWallet?: () => void
    onExportJson?: () => void
    onImportJson?: () => void
}

export default function Navbar({
    wallets = [],
    selectedWalletId = null,
    onSelectWallet = () => { },
    onOpenCreateWallet = () => { },
    onOpenManageWallet = () => { },
    onExportJson = () => { },
    onImportJson = () => { },
}: NavbarProps) {
    const [dropdownOpen, setDropdownOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    const activeWallet = wallets.find((w) => w.id === selectedWalletId)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setDropdownOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 h-16 bg-white/95 backdrop-blur-sm text-neutral-900 border-b border-neutral-200/90 px-4">
            <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-4">

                {/* Kiri: Logo & Nama Aplikasi */}
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-900 text-white border border-blue-950/20">
                        {/* Lapisan Kilap Kaca (Specular Glass Glare - Tanpa Gradient) */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-12 -left-10 w-56 h-[150%] -skew-x-[24deg] bg-white/[0.06] border-r border-white/10"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-12 left-48 w-8 h-[150%] -skew-x-[24deg] bg-white/[0.04]"
                        />
                        <Wallet className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="font-bold text-base leading-tight tracking-tight text-neutral-900">
                            Duit.Gue
                        </h1>
                        <p className="text-xs text-neutral-500 hidden sm:block">
                            Manajemen & Analisis Keuangan
                        </p>
                    </div>
                </div>

                {/* Kanan: Wallet Switcher & JSON Backup/Restore */}
                <div className="flex items-center gap-2 sm:gap-2.5">

                    {/* Dropdown Switcher Wallet Aktif */}
                    <div className="relative" ref={dropdownRef}>
                        <button
                            type="button"
                            onClick={() => setDropdownOpen((prev) => !prev)}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-neutral-50 hover:bg-blue-950/[0.04] text-neutral-800 text-xs font-medium border border-neutral-200 hover:border-blue-900/25 transition cursor-pointer"
                        >
                            <span className="w-2 h-2 rounded-full bg-blue-900 shrink-0" />
                            <span className="max-w-[110px] sm:max-w-[160px] truncate">
                                {activeWallet ? activeWallet.name : 'Pilih Wallet'}
                            </span>
                            <ChevronDown
                                className={`w-3.5 h-3.5 text-neutral-500 transition-transform duration-150 ${dropdownOpen ? 'rotate-180' : ''
                                    }`}
                            />
                        </button>

                        {dropdownOpen && (
                            <div className="absolute right-0 mt-2 w-60 bg-white border border-neutral-200 rounded-xl shadow-lg py-1.5 z-50">
                                <div className="px-3 py-1.5 border-b border-neutral-100 flex items-center justify-between">
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                                        Pembukuan (Wallet)
                                    </span>
                                    {activeWallet && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setDropdownOpen(false)
                                                onOpenManageWallet()
                                            }}
                                            title="Kelola / Ubah Nama / Hapus Wallet"
                                            className="text-neutral-500 hover:text-blue-900 p-1 rounded-md hover:bg-neutral-100 transition cursor-pointer"
                                        >
                                            <Settings2 className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>

                                {/* Daftar Wallet */}
                                <div className="max-h-48 overflow-y-auto py-1">
                                    {wallets.length === 0 ? (
                                        <p className="px-3 py-2 text-xs text-neutral-400">
                                            Belum ada wallet
                                        </p>
                                    ) : (
                                        wallets.map((wallet) => {
                                            const isSelected = wallet.id === selectedWalletId
                                            return (
                                                <button
                                                    key={wallet.id}
                                                    type="button"
                                                    onClick={() => {
                                                        onSelectWallet(wallet.id)
                                                        setDropdownOpen(false)
                                                    }}
                                                    className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between transition cursor-pointer ${isSelected
                                                        ? 'bg-blue-950/[0.06] font-semibold text-blue-950'
                                                        : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                                                        }`}
                                                >
                                                    <span className="truncate">{wallet.name}</span>
                                                    {isSelected && (
                                                        <Check className="w-3.5 h-3.5 text-blue-900 shrink-0" />
                                                    )}
                                                </button>
                                            )
                                        })
                                    )}
                                </div>

                                {/* Tombol Buat Wallet Baru */}
                                <div className="border-t border-neutral-100 pt-1 px-1.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDropdownOpen(false)
                                            onOpenCreateWallet()
                                        }}
                                        className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:text-blue-950 hover:bg-neutral-100 rounded-lg transition cursor-pointer"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Buat Wallet Baru</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="h-5 w-px bg-neutral-200 hidden sm:block" />

                    {/* Impor JSON */}
                    <button
                        type="button"
                        onClick={onImportJson}
                        title="Impor Wallet dari JSON"
                        className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition cursor-pointer"
                    >
                        <Upload className="w-4 h-4" />
                        <span className="hidden md:inline">Impor</span>
                    </button>

                    {/* Ekspor JSON */}
                    <button
                        type="button"
                        onClick={onExportJson}
                        title="Ekspor Wallet Aktif ke JSON"
                        className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium bg-blue-900 text-white hover:bg-blue-950 rounded-lg transition cursor-pointer"
                    >
                        <Download className="w-4 h-4" />
                        <span className="hidden md:inline">Ekspor</span>
                    </button>

                </div>
            </div>
        </nav>
    )
}