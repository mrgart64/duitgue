'use client'

import { ArrowDownLeft, ArrowUpRight, Menu } from 'lucide-react'

interface BottomTransactionBarProps {
    onAddIncome?: () => void
    onAddOutcome?: () => void
    onOpenSettings?: () => void
    className?: string
}

export default function BottomTransactionBar({
    onAddIncome = () => { },
    onAddOutcome = () => { },
    onOpenSettings = () => { },
    className = '',
}: BottomTransactionBarProps) {
    return (
        <nav
            aria-label="Aksi transaksi"
            className={`fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-2px_4px_rgba(15,23,42,0.06)] ${className}`}
        >
            <div className="mx-auto max-w-md flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2.5">
                    <button
                        type="button"
                        onClick={onAddIncome}
                        className="flex items-center justify-center gap-2 py-2.5 px-3.5 bg-blue-900 hover:bg-blue-800 active:translate-y-px text-white border border-blue-900 text-xs sm:text-sm font-semibold tracking-tight transition cursor-pointer"
                    >
                        <ArrowDownLeft className="w-4 h-4 text-white shrink-0 stroke-[2.2]" />
                        <span className="truncate">Pemasukan</span>
                    </button>

                    <button
                        type="button"
                        onClick={onAddOutcome}
                        className="flex items-center justify-center gap-2 py-2.5 px-3.5 bg-slate-100 hover:bg-slate-200 active:translate-y-px text-slate-900 border border-slate-300 text-xs sm:text-sm font-semibold tracking-tight transition cursor-pointer"
                    >
                        <ArrowUpRight className="w-4 h-4 shrink-0 stroke-[2.2]" />
                        <span className="truncate">Pengeluaran</span>
                    </button>
                </div>

                <button
                    type="button"
                    onClick={onOpenSettings}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3.5 bg-white hover:bg-slate-50 active:translate-y-px text-slate-700 hover:text-slate-900 border border-slate-300 text-xs font-semibold tracking-tight transition cursor-pointer"
                >
                    <Menu className="w-3.5 h-3.5 shrink-0 stroke-[2]" />
                    <span>Menu</span>
                </button>
            </div>
        </nav>
    )
}