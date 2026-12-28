'use client'

import { useState, useEffect } from 'react'
import { Wallet, Calculator } from 'lucide-react'
import { BsWalletFill, BsXLg } from 'react-icons/bs'
import {
    useWalletStore,
    type PaymentMethod as StorePaymentMethod,
} from '@/store/useWalletStore'
import Overlay from '../ui/Overlay'

type FormPaymentMethod = 'qris' | 'cash' | 'transfer'

export interface CreateWalletValues {
    name: string
    initialBalance: number
    paymentMethod: FormPaymentMethod
    selectAfterCreate: boolean
}

interface CreateWalletModalProps {
    open: boolean
    onClose: () => void
    onCreated?: (values: CreateWalletValues) => void
    unskippable?: boolean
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

export default function CreateWalletModal({
    open,
    onClose,
    onCreated,
    unskippable = false,
}: CreateWalletModalProps) {
    const wallets = useWalletStore((s) => s.wallets)
    const addWallet = useWalletStore((s) => s.addWallet)
    const selectWallet = useWalletStore((s) => s.selectWallet)

    const currentWalletsEmpty = Object.keys(wallets ?? {}).length === 0

    const [wasFirstWallet, setWasFirstWallet] = useState<boolean>(currentWalletsEmpty)
    const [name, setName] = useState('')
    const [initialBalanceRaw, setInitialBalanceRaw] = useState('')
    const [paymentMethod, setPaymentMethod] = useState<FormPaymentMethod>('qris')
    const [selectAfterCreate, setSelectAfterCreate] = useState(true)
    const [errorMsg, setErrorMsg] = useState('')

    useEffect(() => {
        if (open) {
            setWasFirstWallet(Object.keys(useWalletStore.getState().wallets ?? {}).length === 0)
        } else {
            setName('')
            setInitialBalanceRaw('')
            setPaymentMethod('qris')
            setSelectAfterCreate(true)
            setErrorMsg('')
        }
    }, [open])

    const isLocked = unskippable || wasFirstWallet

    useEffect(() => {
        if (!open || isLocked) return

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => {
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [open, isLocked, onClose])

    if (!open) return null

    const handleBalanceChange = (val: string) => {
        const cleaned = val.replace(/[^0-9+\-*/.\s]/g, '')
        setInitialBalanceRaw(cleaned)
        if (errorMsg) setErrorMsg('')
    }

    const evaluateBalance = (): number => {
        const trimmed = initialBalanceRaw.trim()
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

                return Number.isFinite(result) && result >= 0 ? Math.round(result) : 0
            } catch {
                return 0
            }
        }

        return 0
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        const trimmedName = name.trim()
        if (!trimmedName) {
            setErrorMsg('Nama dompet wajib diisi.')
            return
        }

        const parsedInitialBalance = evaluateBalance()
        const storeMethod = toStorePaymentMethod(paymentMethod)
        const walletId = `wallet_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
        const shouldSelectAfterCreate = wasFirstWallet || selectAfterCreate

        addWallet?.(
            walletId,
            trimmedName,
            parsedInitialBalance,
            storeMethod
        )

        if (shouldSelectAfterCreate) {
            selectWallet?.(walletId)
        }

        onCreated?.({
            name: trimmedName,
            initialBalance: parsedInitialBalance,
            paymentMethod,
            selectAfterCreate: shouldSelectAfterCreate,
        })

        onClose()
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Buat Wallet Baru"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4"
        >
            <div
                className="absolute inset-0"
                onClick={isLocked ? undefined : onClose}
            />
            <Overlay />

            <div className="relative z-10 w-full max-w-sm bg-white text-neutral-900 border border-blue-900 shadow-2xl overflow-hidden">
                {/* Header */}
                <header className="bg-blue-900 text-white px-4 h-13 flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                        <BsWalletFill className="w-5 h-5 me-1 text-white shrink-0" />
                        <h2 className="text-sm font-semibold tracking-tight truncate">
                            {wasFirstWallet ? 'Buat Wallet Pertama' : 'Buat Wallet Baru'}
                        </h2>
                    </div>

                    {!isLocked && (
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup modal buat wallet"
                            className="p-1.5 -mr-1.5 text-white hover:text-white hover:bg-white/20 bg-white/10 border border-white/10 transition cursor-pointer"
                        >
                            <BsXLg className="w-4 h-4" />
                        </button>
                    )}
                </header>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-4 space-y-4 text-xs sm:text-sm">
                    {wasFirstWallet && (
                        <div className="p-3 bg-blue-50 border border-blue-200 text-xs leading-relaxed text-blue-950">
                            <p className="font-semibold mb-0.5">
                                Mulai catat keuanganmu di{' '}
                                <span className="font-mono italic font-bold">
                                    Duit<span className="text-amber-600">.Gue</span>
                                </span>
                            </p>
                            <p className="text-blue-900/85">
                                Buat dompet pertama untuk memisahkan pos dana seperti kas harian,
                                e-wallet, atau tabungan. Seluruh data tersimpan lokal di
                                perangkat ini.
                            </p>
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-neutral-600">
                            Nama Dompet
                        </label>
                        <div className="flex items-center gap-2 px-3 py-2 border border-neutral-300 focus-within:border-blue-900 bg-white transition">
                            <Wallet className="w-4 h-4 text-blue-900 shrink-0" />
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value)
                                    if (errorMsg) setErrorMsg('')
                                }}
                                placeholder="Contoh: Dompet Harian, Tabungan"
                                autoFocus
                                className="w-full text-xs sm:text-sm font-medium text-neutral-900 bg-transparent outline-none placeholder:text-neutral-400"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-neutral-600">
                            Saldo Awal (Opsional)
                        </label>
                        <div className="flex items-center gap-2 px-3 py-2 border border-neutral-300 focus-within:border-blue-900 bg-white transition">
                            <span className="text-xs font-semibold text-neutral-400 select-none">
                                Rp
                            </span>
                            <input
                                type="text"
                                inputMode="decimal"
                                value={initialBalanceRaw}
                                onChange={(e) => handleBalanceChange(e.target.value)}
                                placeholder="0"
                                className="w-full text-sm font-bold text-neutral-900 tabular-nums bg-transparent outline-none placeholder:text-neutral-300"
                            />
                            <Calculator className="w-4 h-4 text-blue-900/75 shrink-0" />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-neutral-600">
                            Metode Utama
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

                    <label
                        className={`flex items-center gap-2 text-xs select-none ${wasFirstWallet
                            ? 'text-neutral-500 cursor-not-allowed'
                            : 'text-neutral-700 cursor-pointer'
                            }`}
                    >
                        <input
                            type="checkbox"
                            checked={wasFirstWallet ? true : selectAfterCreate}
                            disabled={wasFirstWallet}
                            onChange={(e) => setSelectAfterCreate(e.target.checked)}
                            className="w-4 h-4 accent-blue-900 disabled:opacity-70 cursor-pointer disabled:cursor-not-allowed"
                        />
                        <span>
                            Langsung aktifkan dompet setelah dibuat
                            {wasFirstWallet ? ' (wajib untuk wallet pertama)' : ''}
                        </span>
                    </label>

                    {errorMsg && (
                        <p className="text-xs font-medium text-rose-600">
                            {errorMsg}
                        </p>
                    )}

                    <div className={isLocked ? 'pt-1' : 'grid grid-cols-2 gap-2.5 pt-1'}>
                        {!isLocked && (
                            <button
                                type="button"
                                onClick={onClose}
                                className="py-2.5 px-3 bg-neutral-200 hover:bg-neutral-300 text-neutral-900 border border-neutral-300 text-xs sm:text-sm font-semibold transition cursor-pointer"
                            >
                                Batal
                            </button>
                        )}

                        <button
                            type="submit"
                            className="w-full py-2.5 px-3 bg-blue-900 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
                        >
                            Buat Wallet
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}