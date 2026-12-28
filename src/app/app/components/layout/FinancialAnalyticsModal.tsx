'use client'

import { useMemo, useState, useEffect } from 'react'
import { PieChart as PieChartIcon, BarChart3 } from 'lucide-react'
import { BsBarChartFill, BsXLg } from 'react-icons/bs'
import {
    Chart as ChartJS,
    ArcElement,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend,
    type ChartOptions,
} from 'chart.js'
import { Pie, Bar } from 'react-chartjs-2'
import { useWalletStore } from '@/store/useWalletStore'
import { formatIDR } from '@/utils/currency'
import Overlay from '../ui/Overlay'

ChartJS.register(
    ArcElement,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend
)

interface FinancialAnalyticsModalProps {
    open: boolean
    onClose: () => void
}

interface CategoryBreakdownItem {
    key: string
    label: string
    amount: number
    percentage: number
    color: string
}

const EXPENSE_CATEGORY_META: Record<
    string,
    { label: string; color: string }
> = {
    transportation: { label: 'Transportasi', color: '#1e3a8a' },
    food: { label: 'Makanan & Minuman', color: '#dc2626' },
    tool: { label: 'Alat & Perlengkapan', color: '#fbbf24' },
    etc: { label: 'Lain-lain', color: '#475569' },
}

const FALLBACK_COLORS = ['#1d4ed8', '#047857', '#be123c', '#6d28d9']

function getCategoryMeta(catKey: string, index: number) {
    const normalized = (catKey || 'etc').trim().toLowerCase()
    if (EXPENSE_CATEGORY_META[normalized]) {
        return EXPENSE_CATEGORY_META[normalized]
    }
    const formatted =
        normalized.charAt(0).toUpperCase() + normalized.slice(1)
    return {
        label: formatted,
        color: FALLBACK_COLORS[index % FALLBACK_COLORS.length],
    }
}

export default function FinancialAnalyticsModal({
    open,
    onClose,
}: FinancialAnalyticsModalProps) {
    const selectedWalletId = useWalletStore((s) => s.selected_wallet)
    const wallets = useWalletStore((s) => s.wallets)
    const [chartTab, setChartTab] = useState<'pie' | 'bar'>('pie')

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

    const activeWallet = selectedWalletId ? wallets[selectedWalletId] : undefined

    const analytics = useMemo(() => {
        const records = activeWallet?.records ?? []
        const outcomeRecords = records.filter(
            (item) => item.type === 'outcome' && item.category !== 'income'
        )

        const totalOutcome = outcomeRecords.reduce(
            (sum, item) => sum + Number(item.amount || 0),
            0
        )

        const totalsByCategory = new Map<string, number>()
        for (const item of outcomeRecords) {
            const key = (item.category || 'etc').trim().toLowerCase()
            totalsByCategory.set(
                key,
                (totalsByCategory.get(key) ?? 0) + Number(item.amount || 0)
            )
        }

        const sortedEntries = Array.from(totalsByCategory.entries()).sort(
            (a, b) => b[1] - a[1]
        )

        const breakdown: CategoryBreakdownItem[] = sortedEntries.map(
            ([key, amount], idx) => {
                const meta = getCategoryMeta(key, idx)
                const percentage =
                    totalOutcome > 0 ? (amount / totalOutcome) * 100 : 0
                return {
                    key,
                    label: meta.label,
                    amount,
                    percentage,
                    color: meta.color,
                }
            }
        )

        const topCategory = breakdown[0] ?? null

        return {
            totalOutcome,
            breakdown,
            topCategory,
        }
    }, [activeWallet])

    if (!open) return null

    const pieData = {
        labels: analytics.breakdown.map((b) => b.label),
        datasets: [
            {
                label: 'Pengeluaran (Rp)',
                data: analytics.breakdown.map((b) => b.amount),
                backgroundColor: analytics.breakdown.map((b) => b.color),
                borderColor: '#ffffff',
                borderWidth: 2,
            },
        ],
    }

    const barData = {
        labels: analytics.breakdown.map((b) => b.label),
        datasets: [
            {
                label: 'Nominal (Rp)',
                data: analytics.breakdown.map((b) => b.amount),
                backgroundColor: analytics.breakdown.map((b) => b.color),
                maxBarThickness: 44,
            },
        ],
    }

    const commonOptions: ChartOptions<'pie' | 'bar'> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    boxWidth: 12,
                    padding: 12,
                    font: {
                        size: 11,
                    },
                },
            },
            tooltip: {
                callbacks: {
                    label: (ctx) => {
                        const val = Number(ctx.raw ?? 0)
                        const pct =
                            analytics.totalOutcome > 0
                                ? ((val / analytics.totalOutcome) * 100).toFixed(2)
                                : '0.00'
                        return ` ${formatIDR(val)} (${pct}%)`
                    },
                },
            },
        },
    }

    const barOptions: ChartOptions<'bar'> = {
        ...(commonOptions as ChartOptions<'bar'>),
        scales: {
            x: {
                ticks: {
                    font: {
                        size: 11,
                    },
                },
                grid: { display: false },
            },
            y: {
                beginAtZero: true,
                ticks: {
                    font: {
                        size: 11,
                    },
                    callback: (value) => formatIDR(Number(value)),
                },
                grid: { color: 'rgba(0,0,0,0.06)' },
            },
        },
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Analisis Keuangan"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4"
        >
            <Overlay />
            <div className="absolute inset-0" onClick={onClose} />

            <div className="relative z-10 w-full max-w-xl max-h-[90vh] flex flex-col bg-white text-neutral-900 border border-blue-900 shadow-2xl overflow-hidden">
                {/* Header */}
                <header className="bg-blue-900 text-white px-4 h-13 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                        <BsBarChartFill className="w-5 h-5 me-1 text-white shrink-0" />
                        <h2 className="text-sm font-semibold tracking-tight truncate">
                            Analisis Pengeluaran
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup analisis keuangan"
                        className="p-1.5 -mr-1.5 text-white hover:text-white hover:bg-white/20 bg-white/10 border border-white/10 transition cursor-pointer"
                    >
                        <BsXLg className="w-4 h-4" />
                    </button>
                </header>

                {/* Body */}
                <main className="flex-1 overflow-y-auto p-4 space-y-4">
                    {analytics.breakdown.length === 0 ? (
                        <div className="border border-neutral-200 bg-neutral-50 p-8 text-center text-xs sm:text-sm text-neutral-500">
                            Belum ada data pengeluaran pada dompet ini untuk dianalisis.
                        </div>
                    ) : (
                        <>
                            {analytics.topCategory && (
                                <section className="border border-blue-900/20 bg-blue-50/70 px-4 py-3 text-xs sm:text-sm text-blue-950">
                                    📌 Pengeluaran terbesar pada kategori{' '}
                                    <span className="font-bold">
                                        &apos;{analytics.topCategory.label}&apos;
                                    </span>{' '}
                                    sebesar{' '}
                                    <span className="font-bold tabular-nums">
                                        {formatIDR(analytics.topCategory.amount)}
                                    </span>{' '}
                                    (
                                    <span className="font-semibold tabular-nums">
                                        {analytics.topCategory.percentage.toFixed(1)}%
                                    </span>{' '}
                                    dari total pengeluaran).
                                </section>
                            )}

                            <section className="border border-neutral-200 bg-white p-4 space-y-4">
                                <div className="items-center justify-between gap-2">
                                    <div className='mb-4'>
                                        <h3 className="text-xs sm:text-sm font-bold text-neutral-900">
                                            Grafik Pengeluaran per Kategori
                                        </h3>
                                        <p className="text-[11px] text-neutral-500 tabular-nums">
                                            Total: {formatIDR(analytics.totalOutcome)}
                                        </p>
                                    </div>

                                    <div className="inline-flex w-full justify-center border border-neutral-300 bg-neutral-50">
                                        <button
                                            type="button"
                                            onClick={() => setChartTab('pie')}
                                            className={`inline-flex w-full justify-center items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${chartTab === 'pie'
                                                ? 'bg-blue-900 text-white'
                                                : 'text-neutral-600 hover:bg-neutral-100'
                                                }`}
                                        >
                                            <PieChartIcon className="w-3.5 h-3.5" />
                                            <span>Pie Chart</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setChartTab('bar')}
                                            className={`inline-flex w-full justify-center items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${chartTab === 'bar'
                                                ? 'bg-blue-900 text-white'
                                                : 'text-neutral-600 hover:bg-neutral-100'
                                                }`}
                                        >
                                            <BarChart3 className="w-3.5 h-3.5" />
                                            <span>Bar Chart</span>
                                        </button>
                                    </div>
                                </div>

                                <div className="h-64 w-full">
                                    {chartTab === 'pie' ? (
                                        <Pie
                                            data={pieData}
                                            options={commonOptions as ChartOptions<'pie'>}
                                        />
                                    ) : (
                                        <Bar data={barData} options={barOptions} />
                                    )}
                                </div>
                            </section>

                            <section className="border border-neutral-200 bg-white divide-y divide-neutral-100">
                                {analytics.breakdown.map((item) => (
                                    <div
                                        key={item.key}
                                        className="flex items-center justify-between gap-3 px-4 py-3 text-xs sm:text-sm"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <span
                                                className="h-3 w-3 shrink-0"
                                                style={{ backgroundColor: item.color }}
                                            />
                                            <span className="font-medium text-neutral-800 truncate">
                                                {item.label}
                                            </span>
                                        </div>

                                        <div className="text-right tabular-nums shrink-0">
                                            <div className="font-semibold text-neutral-900">
                                                {formatIDR(item.amount)}
                                            </div>
                                            <div className="text-[11px] text-neutral-500">
                                                {item.percentage.toFixed(2)}%
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </section>
                        </>
                    )}
                </main>
            </div>
        </div>
    )
}