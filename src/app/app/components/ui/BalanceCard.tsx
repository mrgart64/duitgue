'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { formatIDR } from '../../../../utils/currency'
import { useWalletStore } from '@/store/useWalletStore'
import {
    ArrowDownLeft,
    ArrowUpRight,
    ChevronDown,
    Plus,
    Check,
    Settings2,
} from 'lucide-react'

export interface WalletItem {
    id: string
    name: string
}

interface BalanceCardProps {
    appName?: string
    wallets?: WalletItem[]
    selectedWalletId?: string | null
    walletName?: string
    balance?: number
    totalIncome?: number
    totalOutcome?: number
    onSelectWallet?: (id: string) => void
    onOpenCreateWallet?: () => void
    onOpenManageWallet?: () => void
    onAddIncome?: () => void
    onAddOutcome?: () => void
}

export default function BalanceCard({
    appName = 'Duit.Gue',
    wallets: propWallets,
    selectedWalletId: propSelectedWalletId,
    walletName: propWalletName,
    balance: propBalance,
    totalIncome: propTotalIncome,
    totalOutcome: propTotalOutcome,
    onSelectWallet,
    onOpenCreateWallet = () => { },
    onOpenManageWallet = () => { },
    onAddIncome = () => { },
    onAddOutcome = () => { },
}: BalanceCardProps) {
    const storeWallets = useWalletStore((s) => s.wallets)
    const storeSelectedWalletId = useWalletStore((s) => s.selected_wallet)
    const selectStoreWallet = useWalletStore((s) => s.selectWallet)
    const hasHydrated = useWalletStore((s) => s._hasHydrated ?? true)

    const [dropdownOpen, setDropdownOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    const resolvedWallets: WalletItem[] = useMemo(() => {
        if (propWallets) return propWallets
        return Object.entries(storeWallets).map(([id, wallet]) => ({
            id,
            name: wallet.name,
        }))
    }, [propWallets, storeWallets])

    const resolvedSelectedId =
        propSelectedWalletId !== undefined
            ? propSelectedWalletId
            : storeSelectedWalletId

    const activeWalletItem = resolvedWallets.find(
        (w) => w.id === resolvedSelectedId
    )
    const displayWalletName =
        activeWalletItem?.name ?? propWalletName ?? 'Pilih Wallet'

    const { computedIncome, computedOutcome, computedBalance } = useMemo(() => {
        const activeRecords = resolvedSelectedId
            ? storeWallets[resolvedSelectedId]?.records ?? []
            : []

        let income = 0
        let outcome = 0

        for (const rec of activeRecords) {
            if (rec.type === 'income') {
                income += rec.amount
            } else if (rec.type === 'outcome') {
                outcome += rec.amount
            }
        }

        return {
            computedIncome: income,
            computedOutcome: outcome,
            computedBalance: income - outcome,
        }
    }, [storeWallets, resolvedSelectedId])

    const finalBalance = propBalance ?? computedBalance
    const finalTotalIncome = propTotalIncome ?? computedIncome
    const finalTotalOutcome = propTotalOutcome ?? computedOutcome

    const handleSelectWallet = (id: string) => {
        selectStoreWallet(id)
        onSelectWallet?.(id)
        setDropdownOpen(false)
    }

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
        <div className="p-5 pb-9 sm:p-6 sm:pb-10">
            {/* Header Aplikasi + Dropdown Switcher Wallet */}
            <header className="relative flex items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-white/15">
                <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg font-bold tracking-tight font-mono italic text-white truncate">
                        {appName.includes('.') ? (
                            <>
                                {appName.split('.')[0]}
                                <span className="text-amber-400 me-2 font-extrabold">
                                    .{appName.split('.').slice(1).join('.')}
                                </span>
                            </>
                        ) : (
                            appName
                        )}
                    </span>
                </div>

                {/* Dropdown Switcher Wallet */}
                <div className="relative shrink-0" ref={dropdownRef}>
                    <button
                        type="button"
                        onClick={() => setDropdownOpen((prev) => !prev)}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-transparent hover:bg-white/10 text-white/90 hover:text-white text-sm font-medium border border-white/20 transition cursor-pointer"
                    >
                        <span className="max-w-[110px] sm:max-w-[150px] truncate">
                            {hasHydrated ? displayWalletName : 'Memuat...'}
                        </span>
                        <ChevronDown
                            className={`w-3.5 h-3.5 text-white/70 transition-transform duration-150 ${dropdownOpen ? 'rotate-180' : ''
                                }`}
                        />
                    </button>

                    {dropdownOpen && (
                        <div className="absolute right-0 mt-2 w-56 bg-white text-neutral-900 border border-neutral-300 shadow-xl py-1.5 z-50">
                            <div className="px-3 py-1.5 border-b border-neutral-200 flex items-center justify-between">
                                <span className="text-[11px] font-medium text-neutral-500">
                                    Wallet
                                </span>
                                {activeWalletItem && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDropdownOpen(false)
                                            onOpenManageWallet()
                                        }}
                                        title="Kelola Wallet"
                                        className="hidden text-neutral-500 hover:text-neutral-900 p-1 hover:bg-neutral-100 transition cursor-pointer"
                                    >
                                        <Settings2 className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>

                            {/* Daftar Wallet */}
                            <div className="max-h-48 overflow-y-auto py-1">
                                {resolvedWallets.length === 0 ? (
                                    <p className="px-3 py-2 text-xs text-neutral-400">
                                        Belum ada wallet
                                    </p>
                                ) : (
                                    resolvedWallets.map((wallet) => {
                                        const isSelected = wallet.id === resolvedSelectedId
                                        return (
                                            <button
                                                key={wallet.id}
                                                type="button"
                                                onClick={() => handleSelectWallet(wallet.id)}
                                                className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between transition cursor-pointer ${isSelected
                                                    ? 'bg-neutral-100 font-semibold text-neutral-950'
                                                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                                                    }`}
                                            >
                                                <span className="truncate">{wallet.name}</span>
                                                {isSelected && (
                                                    <Check className="w-3.5 h-3.5 text-neutral-900 shrink-0" />
                                                )}
                                            </button>
                                        )
                                    })
                                )}
                            </div>

                            {/* Tombol Buat Wallet Baru */}
                            <div className="border-t border-neutral-200 pt-1 px-1.5">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setDropdownOpen(false)
                                        onOpenCreateWallet()
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:text-neutral-950 hover:bg-neutral-100 transition cursor-pointer"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Buat Wallet Baru</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </header>

            {/* Sub-header Card: Label Saldo & Wallet Aktif */}
            <div className="relative flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2 text-xs font-medium text-blue-100/90">
                    <span>Sisa Saldo</span>
                    <span className="text-white/30">•</span>
                    <span className="text-white font-semibold truncate max-w-[160px] sm:max-w-xs">
                        {displayWalletName}
                    </span>
                </div>
            </div>

            {/* Nominal Saldo Utama */}
            <div className="relative">
                <p className="text-xl sm:text-4xl font-bold tracking-tight text-white tabular-nums">
                    {formatIDR(finalBalance)}
                </p>

                {/* Ringkasan Pemasukan & Pengeluaran */}
                <div className="mt-4 grid grid-cols-2 divide-x divide-white/15 text-xs text-blue-50">
                    <div className="flex flex-col gap-0.5 pr-4">
                        <div className="flex items-center gap-1.5 text-white">
                            <span className="font-mono">(+)</span>
                            <span>Total Pemasukan</span>
                        </div>
                        <span className="text-sm font-semibold text-white tabular-nums">
                            {formatIDR(finalTotalIncome)}
                        </span>
                    </div>

                    <div className="flex flex-col gap-0.5 pl-4">
                        <div className="flex items-center gap-1.5 text-white">
                            <span className="font-mono">(-)</span>
                            <span>Total Pengeluaran</span>
                        </div>
                        <span className="text-sm font-semibold text-white tabular-nums">
                            {formatIDR(finalTotalOutcome)}
                        </span>
                    </div>
                </div>
            </div>

            <div className="relative grid grid-cols-2 gap-2.5 pt-4 mt-5 border-t border-white/15 hidden">
                <button
                    type="button"
                    onClick={onAddIncome}
                    className="flex items-center justify-center gap-2 py-2.5 px-3.5 bg-white text-slate-950 hover:bg-slate-100 active:translate-y-px text-sm font-medium tracking-tight transition cursor-pointer"
                >
                    <ArrowDownLeft className="w-4 h-4 text-emerald-700 stroke-[2]" />
                    <span>Pemasukan</span>
                </button>

                <button
                    type="button"
                    onClick={onAddOutcome}
                    className="flex items-center justify-center gap-2 py-2.5 px-3.5 bg-slate-950/40 text-white hover:bg-slate-950/60 active:translate-y-px border border-white/15 text-sm font-medium tracking-tight transition cursor-pointer"
                >
                    <ArrowUpRight className="w-4 h-4 text-rose-400 stroke-[2]" />
                    <span>Pengeluaran</span>
                </button>
            </div>
        </div>
    )
}