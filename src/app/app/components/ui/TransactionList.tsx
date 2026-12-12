'use client'

import { useMemo, type CSSProperties } from 'react'
import { formatIDR } from '../../../../utils/currency'
import { useWalletStore } from '@/store/useWalletStore'

export type TransactionType = 'income' | 'outcome'
export type TransactionCategory = 'food' | 'transportation' | 'tool' | 'income' | 'etc'
export type PaymentMethod = 'qris' | 'cash' | 'transfer' | 'QRIS' | 'Cash' | 'Transfer'

export interface TransactionRecord {
    id: string
    name: string
    type: TransactionType
    category: TransactionCategory | string
    amount: number
    datetime: string
    paymentMethod?: PaymentMethod | string
}

interface TransactionListProps {
    transactions?: TransactionRecord[]
    onSelect?: (item: TransactionRecord) => void
    onEdit?: (item: TransactionRecord) => void
    onDelete?: (id: string) => void
}

interface DayGroup {
    dateKey: string
    label: string
    netAmount: number
    items: TransactionRecord[]
}

const CATEGORY_MAP: Record<string, string> = {
    food: 'Makanan & Minuman',
    transportation: 'Transportasi',
    tool: 'Alat & Perlengkapan',
    income: 'Pemasukan',
    etc: 'Lain-lain',
}

const PAYMENT_METHOD_MAP: Record<string, string> = {
    qris: 'QRIS',
    cash: 'Cash',
    transfer: 'Transfer',
}

export function translateCategory(catKey: string): string {
    if (!catKey || !catKey.trim()) return 'Lain-lain'
    const key = catKey.trim().toLowerCase()
    return CATEGORY_MAP[key] ?? key.charAt(0).toUpperCase() + key.slice(1)
}

export function formatPaymentMethod(method?: string): string {
    if (!method || !method.trim()) return 'Cash'
    const key = method.trim().toLowerCase()
    return PAYMENT_METHOD_MAP[key] ?? method.trim()
}

function getDateKey(datetime: string): string {
    const parsed = new Date(datetime)
    if (!Number.isNaN(parsed.getTime())) {
        const year = parsed.getFullYear()
        const month = String(parsed.getMonth() + 1).padStart(2, '0')
        const day = String(parsed.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
    }
    return datetime.slice(0, 10)
}

function formatDayLabel(dateKey: string): string {
    const parts = dateKey.split('-').map(Number)
    if (parts.length !== 3 || parts.some(Number.isNaN)) return dateKey

    const [year, month, day] = parts
    const date = new Date(year, month - 1, day)
    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(date)
}

function formatTimeLabel(datetime: string): string {
    const parsed = new Date(datetime)
    if (Number.isNaN(parsed.getTime())) return ''
    return new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
    }).format(parsed)
}

const bottomFadeStyle: CSSProperties = {
    WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 78%, transparent 100%)',
    maskImage: 'linear-gradient(to bottom, #000 0%, #000 78%, transparent 100%)',
}

export default function TransactionList({
    transactions: propTransactions,
    onSelect,
    onEdit,
}: TransactionListProps) {
    const selectedWalletId = useWalletStore((s) => s.selected_wallet)
    const wallets = useWalletStore((s) => s.wallets)

    const resolvedTransactions = useMemo<TransactionRecord[]>(() => {
        if (propTransactions) return propTransactions

        const activeWallet = wallets[selectedWalletId]
        if (!activeWallet) return []

        return activeWallet.records.map((rec) => ({
            id: rec.id,
            name: rec.name,
            type: rec.type,
            category: rec.category,
            amount: rec.amount,
            datetime: rec.datetime,
            paymentMethod: rec.method,
        }))
    }, [propTransactions, wallets, selectedWalletId])

    const groupedByDay = useMemo<DayGroup[]>(() => {
        const map = new Map<string, DayGroup>()

        const sorted = [...resolvedTransactions].sort(
            (a, b) => new Date(b.datetime).getTime() - new Date(a.datetime).getTime()
        )

        for (const item of sorted) {
            const dateKey = getDateKey(item.datetime)
            const signedAmount = item.type === 'income' ? item.amount : -item.amount

            const existing = map.get(dateKey)
            if (existing) {
                existing.items.push(item)
                existing.netAmount += signedAmount
            } else {
                map.set(dateKey, {
                    dateKey,
                    label: formatDayLabel(dateKey),
                    netAmount: signedAmount,
                    items: [item],
                })
            }
        }

        return Array.from(map.values())
    }, [resolvedTransactions])

    if (groupedByDay.length === 0) {
        return (
            <div className="py-8 text-center text-xs text-neutral-400">
                Belum ada transaksi di wallet ini.
            </div>
        )
    }

    return (
        <div
            // style={bottomFadeStyle}
            className="w-full h-[calc(100dvh-20rem)] min-h-56 overflow-y-auto pb-10 space-y-5 w-full max-w-7xl mx-auto"
        >
            {groupedByDay.map((group) => {
                const isPositiveNet = group.netAmount >= 0

                return (
                    <section key={group.dateKey}>
                        {/* Header Hari */}
                        <div className="sticky top-0 z-10 py-1.5 px-1 bg-white/95 backdrop-blur-xs border-b border-neutral-200 flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                                {group.label}
                            </span>
                            <span
                                className={`font-mono text-[11px] font-semibold tabular-nums ${isPositiveNet ? 'text-blue-900' : 'text-neutral-600'
                                    }`}
                            >
                                {isPositiveNet ? '+' : '-'} {formatIDR(Math.abs(group.netAmount))}
                            </span>
                        </div>

                        {/* Transaksi di Hari Tersebut */}
                        <ul className="divide-y divide-neutral-200/70">
                            {group.items.map((item) => {
                                const isIncome = item.type === 'income'
                                const jam = formatTimeLabel(item.datetime)
                                const metode = formatPaymentMethod(item.paymentMethod)
                                const handleRowClick = onSelect ?? onEdit

                                return (
                                    <li
                                        key={item.id}
                                        onClick={handleRowClick ? () => handleRowClick(item) : undefined}
                                        className={`py-3 flex items-center justify-between gap-4 px-1.5 rounded-lg transition ${handleRowClick
                                            ? 'hover:bg-neutral-100/70 cursor-pointer'
                                            : 'hover:bg-neutral-100/40'
                                            }`}
                                    >
                                        {/* Kiri: Nama & Metadata */}
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs sm:text-sm font-medium text-neutral-900 truncate">
                                                {item.name}
                                            </p>
                                            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-neutral-500">
                                                {jam && (
                                                    <>
                                                        <span className="font-mono text-neutral-400">
                                                            {jam}
                                                        </span>
                                                        <span>•</span>
                                                    </>
                                                )}
                                                <span className="truncate">
                                                    {translateCategory(item.category)}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Kanan: Nominal di Atas, Metode Pembayaran di Bawah */}
                                        <div className="flex flex-col items-end shrink-0">
                                            <span
                                                className={`text-xs sm:text-sm font-semibold tabular-nums ${isIncome ? 'text-blue-900' : 'text-neutral-900'
                                                    }`}
                                            >
                                                {isIncome ? '+' : '-'} {formatIDR(item.amount)}
                                            </span>
                                            <span className="mt-0.5 text-[10px] font-medium text-neutral-400">
                                                {metode}
                                            </span>
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                    </section>
                )
            })}
        </div>
    )
}