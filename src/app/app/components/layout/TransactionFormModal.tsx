'use client'

import { useState, useEffect, useMemo } from 'react'
import {
    ChevronLeft,
    ChevronRight,
    Calendar,
    Clock,
    Calculator,
} from 'lucide-react'
import { BsPlusSquareFill, BsPencilSquare, BsXLg } from 'react-icons/bs'
import type {
    TransactionCategory,
    TransactionRecord,
    TransactionType,
} from '../ui/TransactionList'
import {
    useWalletStore,
    type PaymentMethod as StorePaymentMethod,
    type WalletRecord,
} from '@/store/useWalletStore'
import Overlay from '../ui/Overlay'

type FormPaymentMethod = 'qris' | 'cash' | 'transfer'

export interface TransactionFormValues {
    id?: string
    name: string
    type: TransactionType
    category: TransactionCategory | string
    amount: number
    datetime: string
    paymentMethod: FormPaymentMethod
}

interface TransactionFormModalProps {
    open: boolean
    initialType?: TransactionType
    initialData?: TransactionRecord | null
    onClose: () => void
    onSubmit?: (
        values: TransactionFormValues,
        options: { continueAdding: boolean }
    ) => void
}

const ALL_CATEGORIES: { value: TransactionCategory; label: string }[] = [
    { value: 'food', label: 'Makanan & Minuman' },
    { value: 'transportation', label: 'Transportasi' },
    { value: 'tool', label: 'Alat & Perlengkapan' },
    { value: 'etc', label: 'Lain-lain' },
    { value: 'income', label: 'Pemasukan' },
]

const EXPENSE_CATEGORIES = ALL_CATEGORIES.filter((cat) => cat.value !== 'income')
const INCOME_CATEGORIES = ALL_CATEGORIES.filter((cat) => cat.value === 'income')

function getAllowedCategories(txType: TransactionType) {
    return txType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
}

function normalizeCategoryForType(txType: TransactionType, rawCategory?: string): string {
    const allowed = getAllowedCategories(txType)
    if (txType === 'income') {
        return 'income'
    }
    if (rawCategory && rawCategory !== 'income' && allowed.some((c) => c.value === rawCategory)) {
        return rawCategory
    }
    return 'food'
}

const PAYMENT_METHODS: { value: FormPaymentMethod; label: string }[] = [
    { value: 'qris', label: 'QRIS' },
    { value: 'cash', label: 'Cash' },
    { value: 'transfer', label: 'Transfer' },
]

function toStorePaymentMethod(method: FormPaymentMethod): StorePaymentMethod {
    if (method === 'qris') return 'QRIS'
    if (method === 'transfer') return 'transfer'
    return 'cash'
}

function toFormPaymentMethod(method?: string): FormPaymentMethod {
    const normalized = (method || 'qris').trim().toLowerCase()
    if (normalized === 'cash' || normalized === 'transfer' || normalized === 'qris') {
        return normalized
    }
    return 'qris'
}

function toDateInputValue(date: Date): string {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

function toTimeInputValue(date: Date): string {
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${hours}:${minutes}`
}

function formatDisplayDate(dateStr: string): string {
    if (!dateStr) return ''
    const parts = dateStr.split('-').map(Number)
    if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr
    const [year, month, day] = parts
    const d = new Date(Date.UTC(year, month - 1, day))
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    })
        .format(d)
        .replace(/\s+/g, '-')
}

function shiftDateString(dateStr: string, deltaDays: number): string {
    if (!dateStr) return ''
    const parts = dateStr.split('-').map(Number)
    if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr
    const [year, month, day] = parts
    const d = new Date(year, month - 1, day + deltaDays)
    return toDateInputValue(d)
}

export default function TransactionFormModal({
    open,
    initialType = 'outcome',
    initialData = null,
    onClose,
    onSubmit,
}: TransactionFormModalProps) {
    const selectedWalletId = useWalletStore((s) => s.selected_wallet)
    const addRecord = useWalletStore((s) => s.addRecord)
    const updateRecord = useWalletStore((s) => s.updateRecord)

    const [type, setType] = useState<TransactionType>(initialType)
    const [dateStr, setDateStr] = useState<string>('')
    const [timeStr, setTimeStr] = useState<string>('')
    const [amountRaw, setAmountRaw] = useState<string>('')
    const [name, setName] = useState<string>('')
    const [category, setCategory] = useState<string>('food')
    const [paymentMethod, setPaymentMethod] = useState<FormPaymentMethod>('qris')
    const [errorMsg, setErrorMsg] = useState<string>('')

    const availableCategories = useMemo(() => getAllowedCategories(type), [type])

    useEffect(() => {
        if (!open) return

        const now = new Date()

        if (initialData) {
            const parsed = new Date(initialData.datetime)
            const validDate = Number.isNaN(parsed.getTime()) ? now : parsed
            setType(initialData.type)
            setDateStr(toDateInputValue(validDate))
            setTimeStr(toTimeInputValue(validDate))
            setAmountRaw(String(initialData.amount))
            setName(initialData.name)
            setCategory(normalizeCategoryForType(initialData.type, initialData.category))
            setPaymentMethod(toFormPaymentMethod(initialData.paymentMethod))
        } else {
            setType(initialType)
            setDateStr(toDateInputValue(now))
            setTimeStr(toTimeInputValue(now))
            setAmountRaw('')
            setName('')
            setCategory(normalizeCategoryForType(initialType))
            setPaymentMethod('qris')
        }
        setErrorMsg('')
    }, [open, initialType, initialData])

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

    const handleTypeSwitch = (nextType: TransactionType) => {
        setType(nextType)
        setCategory((prev) => normalizeCategoryForType(nextType, prev))
    }

    const handleAmountChange = (val: string) => {
        const cleaned = val.replace(/[^0-9+\-*/.\s]/g, '')
        setAmountRaw(cleaned)
        if (errorMsg) setErrorMsg('')
    }

    const evaluateAmount = (): number => {
        const trimmed = amountRaw.trim()
        if (!trimmed) return 0

        if (/^\d+$/.test(trimmed)) {
            return Number(trimmed)
        }

        if (/^[0-9+\-*/.\s]+$/.test(trimmed)) {
            try {
                const tokens = trimmed.match(/(\d+(?:\.\d+)?|[+\-*/])/g)
                if (!tokens || tokens.length === 0) return 0

                const nums: number[] = []
                const ops: string[] = []

                for (const token of tokens) {
                    if (/^\d+(?:\.\d+)?$/.test(token)) {
                        const n = Number(token)
                        if (
                            ops.length > 0 &&
                            (ops[ops.length - 1] === '*' || ops[ops.length - 1] === '/')
                        ) {
                            const op = ops.pop()!
                            const prev = nums.pop()!
                            if (op === '*') nums.push(prev * n)
                            else nums.push(n !== 0 ? prev / n : prev)
                        } else {
                            nums.push(n)
                        }
                    } else {
                        ops.push(token)
                    }
                }

                let result = nums[0] ?? 0
                let numIdx = 1
                for (const op of ops) {
                    const nextNum = nums[numIdx++] ?? 0
                    if (op === '+') result += nextNum
                    else if (op === '-') result -= nextNum
                }

                return Number.isFinite(result) && result > 0 ? Math.round(result) : 0
            } catch {
                return 0
            }
        }

        return 0
    }

    const handleCommit = (continueAdding: boolean) => {
        const parsedAmount = evaluateAmount()
        if (parsedAmount <= 0) {
            setErrorMsg('Nominal transaksi harus lebih dari 0.')
            return
        }

        const safeCategory = normalizeCategoryForType(type, category)

        const finalName =
            name.trim() ||
            ALL_CATEGORIES.find((c) => c.value === safeCategory)?.label ||
            (type === 'income' ? 'Pemasukan' : 'Pengeluaran')

        const safeDateStr = dateStr || '2026-01-01'
        const safeTimeStr = timeStr || '00:00'

        const [year, month, day] = safeDateStr.split('-').map(Number)
        const [hours, minutes] = safeTimeStr.split(':').map(Number)
        const combined = new Date(
            Number.isFinite(year) ? year : 2026,
            Number.isFinite(month) ? month - 1 : 0,
            Number.isFinite(day) ? day : 1,
            Number.isFinite(hours) ? hours : 0,
            Number.isFinite(minutes) ? minutes : 0,
            0
        )

        const isoDatetime = combined.toISOString()
        const storeMethod = toStorePaymentMethod(paymentMethod)
        const normalizedCategory = safeCategory as WalletRecord['category']

        if (selectedWalletId) {
            if (initialData?.id) {
                updateRecord?.(selectedWalletId, initialData.id, {
                    name: finalName,
                    type,
                    category: normalizedCategory,
                    amount: parsedAmount,
                    method: storeMethod,
                    datetime: isoDatetime,
                })
            } else {
                addRecord(selectedWalletId, {
                    name: finalName,
                    type,
                    category: normalizedCategory,
                    amount: parsedAmount,
                    method: storeMethod,
                    datetime: isoDatetime,
                })
            }
        }

        const submittedValues: TransactionFormValues = {
            id: initialData?.id,
            name: finalName,
            type,
            category: safeCategory,
            amount: parsedAmount,
            datetime: isoDatetime,
            paymentMethod,
        }

        onSubmit?.(submittedValues, { continueAdding })

        if (continueAdding && !initialData) {
            const nextNow = new Date()
            setDateStr(toDateInputValue(nextNow))
            setTimeStr(toTimeInputValue(nextNow))
            setAmountRaw('')
            setName('')
            setCategory(normalizeCategoryForType(type))
            setErrorMsg('')
        } else {
            onClose()
        }
    }

    const isOutcome = type === 'outcome'
    const modalTitle = initialData
        ? 'Ubah Transaksi'
        : isOutcome
            ? 'Catat Pengeluaran'
            : 'Catat Pemasukan'

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={isOutcome ? 'Form Pengeluaran' : 'Form Pemasukan'}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4"
        >
            <Overlay />
            <div className="absolute inset-0" onClick={onClose} />

            <div className="relative z-10 w-full max-w-md max-h-[90vh] flex flex-col bg-white text-neutral-900 border border-blue-900 shadow-2xl overflow-hidden">
                {/* Top Bar Biru Tua */}
                <header className="bg-blue-900 text-white px-4 h-13 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                        {initialData ? (
                            <BsPencilSquare className="w-5 h-5 me-1 text-white shrink-0" />
                        ) : (
                            <BsPlusSquareFill className="w-5 h-5 me-1 text-white shrink-0" />
                        )}
                        <h2 className="text-sm font-semibold tracking-tight truncate">
                            {modalTitle}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup form"
                        className="p-1.5 -mr-1.5 text-white hover:text-white hover:bg-white/20 bg-white/10 border border-white/10 transition cursor-pointer"
                    >
                        <BsXLg className="w-4 h-4" />
                    </button>
                </header>

                {/* Area Konten Form */}
                <main className="flex-1 overflow-y-auto p-4 space-y-4">
                    {/* Baris 1: Toggle Tipe Transaksi */}
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => handleTypeSwitch('income')}
                            className={`py-2 px-3 text-xs sm:text-sm font-semibold border transition cursor-pointer ${!isOutcome
                                ? 'bg-blue-900 text-white border-blue-900'
                                : 'bg-neutral-100 text-neutral-600 border-neutral-300 hover:bg-neutral-200/80'
                                }`}
                        >
                            Pemasukan
                        </button>

                        <button
                            type="button"
                            onClick={() => handleTypeSwitch('outcome')}
                            className={`py-2 px-3 text-xs sm:text-sm font-semibold border transition cursor-pointer ${isOutcome
                                ? 'bg-neutral-900 text-white border-neutral-900'
                                : 'bg-neutral-100 text-neutral-600 border-neutral-300 hover:bg-neutral-200/80'
                                }`}
                        >
                            Pengeluaran
                        </button>
                    </div>

                    {/* Baris 2: Tanggal & Jam */}
                    <div className="grid grid-cols-[1fr_auto] gap-2">
                        {/* Tanggal */}
                        <div className="relative flex items-center justify-between px-2 py-2 border border-neutral-300 bg-white">
                            <button
                                type="button"
                                onClick={() => setDateStr((prev) => shiftDateString(prev, -1))}
                                aria-label="Hari sebelumnya"
                                className="p-1 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition cursor-pointer"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>

                            <span className="text-xs sm:text-sm font-medium text-neutral-800 tabular-nums select-none">
                                {formatDisplayDate(dateStr)}
                            </span>

                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => setDateStr((prev) => shiftDateString(prev, 1))}
                                    aria-label="Hari berikutnya"
                                    className="p-1 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition cursor-pointer"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>

                                <label className="relative p-1 text-blue-900 hover:bg-neutral-100 transition cursor-pointer">
                                    <Calendar className="w-4 h-4" />
                                    <input
                                        type="date"
                                        value={dateStr}
                                        onChange={(e) => e.target.value && setDateStr(e.target.value)}
                                        aria-label="Pilih tanggal"
                                        className="sr-only"
                                    />
                                </label>
                            </div>
                        </div>

                        {/* Jam */}
                        <label className="relative flex items-center gap-2 px-3 py-2 border border-neutral-300 bg-white cursor-pointer">
                            <span className="text-xs sm:text-sm font-medium text-neutral-800 tabular-nums">
                                {timeStr}
                            </span>
                            <Clock className="w-4 h-4 text-blue-900 shrink-0" />
                            <input
                                type="time"
                                value={timeStr}
                                onChange={(e) => e.target.value && setTimeStr(e.target.value)}
                                aria-label="Pilih jam"
                                className="sr-only"
                            />
                        </label>
                    </div>

                    {/* Baris 3: Input Nominal Utama */}
                    <div className="space-y-1">
                        <label
                            className={`block text-[11px] font-semibold tracking-tight ${isOutcome ? 'text-neutral-800' : 'text-blue-900'
                                }`}
                        >
                            {isOutcome ? 'Nominal Pengeluaran' : 'Nominal Pemasukan'}
                        </label>
                        <div className="flex items-center gap-2 px-3.5 py-2.5 border border-neutral-300 focus-within:border-blue-900 bg-white transition">
                            <span className="text-sm font-semibold text-neutral-400 select-none">
                                Rp
                            </span>
                            <input
                                type="text"
                                inputMode="decimal"
                                value={amountRaw}
                                onChange={(e) => handleAmountChange(e.target.value)}
                                placeholder="0"
                                className="w-full text-base sm:text-lg font-bold text-neutral-900 tabular-nums bg-transparent outline-none placeholder:text-neutral-300"
                            />
                            <Calculator className="w-4 h-4 text-blue-900/75 shrink-0" />
                        </div>
                        {errorMsg && (
                            <p className="text-xs font-medium text-rose-600">{errorMsg}</p>
                        )}
                    </div>

                    {/* Baris 4: Catatan / Nama Transaksi */}
                    <div className="space-y-1">
                        <label className="block text-[11px] font-medium text-neutral-500">
                            Catatan Transaksi
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Catatan (contoh: Nasi Goreng, Bensin)"
                            className="w-full px-3.5 py-2.5 border border-neutral-300 focus:border-blue-900 bg-white text-xs sm:text-sm text-neutral-900 outline-none placeholder:text-neutral-400 transition"
                        />
                    </div>

                    {/* Baris 5: Kategori & Metode Pembayaran */}
                    <div className="grid gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-[11px] font-medium text-neutral-500">
                                Kategori
                            </label>
                            <select
                                value={category}
                                onChange={(e) =>
                                    setCategory(normalizeCategoryForType(type, e.target.value))
                                }
                                className="w-full px-3 py-2 border border-neutral-300 bg-white text-xs sm:text-sm font-medium text-neutral-800 outline-none focus:border-blue-900 transition"
                            >
                                {availableCategories.map((cat) => (
                                    <option key={cat.value} value={cat.value}>
                                        {cat.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-[11px] font-medium text-neutral-500">
                                Metode Bayar
                            </label>
                            <div className="grid grid-cols-3 border border-neutral-300 bg-neutral-50">
                                {PAYMENT_METHODS.map((pm) => {
                                    const active = paymentMethod === pm.value
                                    return (
                                        <button
                                            key={pm.value}
                                            type="button"
                                            onClick={() => setPaymentMethod(pm.value)}
                                            className={`py-2 text-[11px] font-semibold transition cursor-pointer ${active
                                                ? 'bg-blue-900 text-white'
                                                : 'text-neutral-600 hover:bg-neutral-100'
                                                }`}
                                        >
                                            {pm.label}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                </main>

                {/* Footer Dua Tombol: Simpan dan Keluar | Simpan dan Lanjutkan */}
                <footer className="bg-neutral-100 border-t border-neutral-200 px-4 py-3 shrink-0">
                    <div className="grid grid-cols-2 gap-2.5">
                        <button
                            type="button"
                            onClick={() => handleCommit(false)}
                            className="py-2.5 px-3 bg-neutral-200 hover:bg-neutral-300 active:translate-y-px text-blue-950 border border-neutral-300 text-xs sm:text-sm font-semibold transition cursor-pointer"
                        >
                            Simpan dan keluar
                        </button>

                        <button
                            type="button"
                            onClick={() => handleCommit(true)}
                            className="py-2.5 px-3 bg-blue-900 hover:bg-blue-800 active:translate-y-px text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
                        >
                            Simpan dan Lanjutkan
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    )
}
