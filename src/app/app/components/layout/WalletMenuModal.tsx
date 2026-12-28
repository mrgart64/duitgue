'use client'

import { useRef, useState, useEffect } from 'react'
import {
    BarChart3,
    Download,
    Upload,
    Pencil,
    Trash2,
    Check,
    Coffee,
    MessageSquareHeart,
    Info,
    FileText,
    FileSpreadsheet,
} from 'lucide-react'
import { BsXLg } from 'react-icons/bs'
import { useWalletStore, type Wallet, type WalletRecord } from '@/store/useWalletStore'
import { formatIDR } from '@/utils/currency'
import CardBackground from '../ui/CardBackground'
import Overlay from '../ui/Overlay'

interface WalletMenuModalProps {
    open: boolean
    onClose: () => void
    onOpenAnalytics: () => void
    onOpenDonation?: () => void
    onOpenFeedback?: () => void
    onOpenAbout?: () => void
}

function escapeXml(value: string | number): string {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;')
}

function escapeHtml(value: string | number): string {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
}

function formatRecordDate(iso: string): string {
    const parsed = new Date(iso)
    if (Number.isNaN(parsed.getTime())) return iso
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(parsed)
}

function summarizeRecords(records: WalletRecord[]) {
    let income = 0
    let outcome = 0
    for (const rec of records) {
        if (rec.type === 'income') income += Number(rec.amount || 0)
        else if (rec.type === 'outcome') outcome += Number(rec.amount || 0)
    }
    return {
        income,
        outcome,
        balance: income - outcome,
    }
}

export default function WalletMenuModal({
    open,
    onClose,
    onOpenAnalytics,
    onOpenDonation,
    onOpenFeedback,
    onOpenAbout,
}: WalletMenuModalProps) {
    const selectedWalletId = useWalletStore((s) => s.selected_wallet)
    const wallets = useWalletStore((s) => s.wallets)
    const renameWallet = useWalletStore((s) => s.renameWallet)
    const deleteWallet = useWalletStore((s) => s.deleteWallet)
    const importWalletsAppend = useWalletStore((s) => s.importWalletsAppend)

    const fileInputRef = useRef<HTMLInputElement>(null)
    const [renaming, setRenaming] = useState(false)
    const [walletNameInput, setWalletNameInput] = useState('')
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [feedback, setFeedback] = useState<{
        type: 'success' | 'error'
        message: string
    } | null>(null)

    const activeWallet = selectedWalletId ? wallets[selectedWalletId] : undefined

    useEffect(() => {
        if (!open) {
            setRenaming(false)
            setConfirmDelete(false)
            setFeedback(null)
        } else if (activeWallet) {
            setWalletNameInput(activeWallet.name)
        }
    }, [open, activeWallet])

    useEffect(() => {
        if (!feedback) return
        const timer = window.setTimeout(() => {
            setFeedback(null)
        }, 3000)
        return () => window.clearTimeout(timer)
    }, [feedback])

    if (!open) return null

    const handleExportJson = () => {
        try {
            const payload = {
                exported_at: new Date().toISOString(),
                selected_wallet: selectedWalletId,
                wallets,
            }
            const blob = new Blob([JSON.stringify(payload, null, 2)], {
                type: 'application/json',
            })
            const url = URL.createObjectURL(blob)
            const anchor = document.createElement('a')
            anchor.href = url
            anchor.download = `duitgue-wallets-${Date.now()}.json`
            document.body.appendChild(anchor)
            anchor.click()
            anchor.remove()
            URL.revokeObjectURL(url)

            setFeedback({
                type: 'success',
                message: 'Data dompet berhasil diekspor.',
            })
        } catch {
            setFeedback({
                type: 'error',
                message: 'Gagal mengekspor data.',
            })
        }
    }

    const handlePrintPdf = () => {
        if (!activeWallet) {
            setFeedback({
                type: 'error',
                message: 'Pilih dompet terlebih dahulu untuk mencetak laporan.',
            })
            return
        }

        const records = activeWallet.records ?? []
        const { income, outcome, balance } = summarizeRecords(records)
        const printedAt = new Intl.DateTimeFormat('id-ID', {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date())

        const rowsHtml =
            records.length === 0
                ? `<tr><td colspan="6" style="text-align:center;padding:14px;color:#64748b;">Belum ada transaksi pada dompet ini.</td></tr>`
                : records
                    .map((rec, idx) => {
                        const isInc = rec.type === 'income'
                        return `
                              <tr>
                                  <td>${idx + 1}</td>
                                  <td>${escapeHtml(formatRecordDate(rec.datetime))}</td>
                                  <td>${escapeHtml(rec.name)}</td>
                                  <td>${escapeHtml(rec.category)}</td>
                                  <td>${escapeHtml(rec.method)}</td>
                                  <td style="text-align:right;font-weight:600;color:${isInc ? '#1e3a8a' : '#991b1b'};">
                                      ${isInc ? '+' : '-'} ${escapeHtml(formatIDR(rec.amount))}
                                  </td>
                              </tr>
                          `
                    })
                    .join('')

        const basis64LogoSrc = `${window.location.origin}/images/basis64.png`

        const html = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
        <meta charset="utf-8" />
        <title>Laporan Keuangan - ${escapeHtml(activeWallet.name)}</title>
        <style>
            * { box-sizing: border-box; }
            body { font-family: Arial, sans-serif; color: #0f172a; margin: 24px; font-size: 12px; background: #ffffff; }
            .top-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 16px;
                padding: 10px 14px;
                margin-bottom: 18px;
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-left: 4px solid #1e3a8a;
                border-radius: 4px;
            }
            .brand-wrap { display: flex; flex-direction: column; gap: 2px; }
            .brand-name { font-family: "Courier New", monospace; font-size: 19px; font-weight: 800; font-style: italic; letter-spacing: -0.02em; line-height: 1.1; }
            .brand-tagline { font-size: 10px; color: #64748b; letter-spacing: 0.04em; text-transform: uppercase; }
            .brand-duit { color: #1e3a8a; }
            .brand-gue { color: #f59e0b; }
            .builder-badge {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 5px 10px;
                border: 1px solid #cbd5e1;
                border-radius: 4px;
                background: #ffffff;
                font-family: "Courier New", monospace;
                font-size: 11px;
                font-weight: 700;
                color: #0f172a;
            }
            .builder-logo { width: 20px; height: 20px; object-fit: contain; display: block; }
            h1 { margin: 0 0 4px 0; font-size: 17px; color: #1e3a8a; }
            .meta { color: #64748b; font-size: 11px; margin-bottom: 16px; }
            .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 18px; }
            .card { border: 1px solid #cbd5e1; padding: 10px; background: #f8fafc; }
            .card-label { font-size: 10px; text-transform: uppercase; color: #64748b; }
            .card-val { font-size: 14px; font-weight: 700; margin-top: 4px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #cbd5e1; padding: 7px 8px; text-align: left; }
            th { background: #1e3a8a; color: #ffffff; font-size: 11px; }
            .report-footer {
                margin-top: 24px;
                padding: 12px 14px;
                border-top: 2px solid #1e3a8a;
                background: #f8fafc;
                display: flex;
                align-items: center;
                justify-content: space-between;
                flex-wrap: wrap;
                gap: 12px;
                break-inside: avoid;
                page-break-inside: avoid;
            }
            .footer-logos {
                display: flex;
                align-items: center;
                gap: 8px;
                font-family: "Courier New", monospace;
                font-size: 14px;
                font-weight: 800;
                font-style: normal;
                color: #0f172a;
            }
            .footer-by { font-size: 11px; font-weight: 600; color: #64748b; font-family: Arial, sans-serif; }
            .footer-app-logo { font-style: italic; font-weight: 800; }
            .footer-builder-logo { width: 24px; height: 24px; object-fit: contain; display: block; }
            .footer-brand-duit { color: #1e3a8a; font-weight: 800; }
            .footer-brand-gue { color: #f59e0b; font-weight: 800; }
            .footer-links {
                display: flex;
                flex-direction: column;
                align-items: flex-end;
                gap: 2px;
                font-family: "Courier New", monospace;
                font-size: 11px;
            }
            .footer-links a { color: #1e3a8a; text-decoration: none; font-weight: 700; }
            @media print {
                body { margin: 12px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
        </style>
    </head>
    <body>
        <div class="top-header">
            <div class="brand-wrap">
                <span class="brand-name"><span class="brand-duit">Duit</span><span class="brand-gue">.Gue</span></span>
                <span class="brand-tagline">Catatan &amp; Ringkasan Keuangan</span>
            </div>
            <div class="builder-badge">
                <img src="${escapeHtml(basis64LogoSrc)}" alt="Logo BASIS-64" class="builder-logo" onerror="this.style.display='none'" />
                <span>BASIS-64</span>
            </div>
        </div>

        <h1>Laporan Keuangan — ${escapeHtml(activeWallet.name)}</h1>
        <div class="meta">Dicetak pada: ${escapeHtml(printedAt)} • Total Transaksi: ${records.length}</div>
        <div class="summary">
            <div class="card">
                <div class="card-label">Total Pemasukan</div>
                <div class="card-val">${escapeHtml(formatIDR(income))}</div>
            </div>
            <div class="card">
                <div class="card-label">Total Pengeluaran</div>
                <div class="card-val">${escapeHtml(formatIDR(outcome))}</div>
            </div>
            <div class="card">
                <div class="card-label">Sisa Saldo</div>
                <div class="card-val">${escapeHtml(formatIDR(balance))}</div>
            </div>
        </div>

        <table>
            <thead>
                <tr>
                    <th>No</th>
                    <th>Tanggal &amp; Jam</th>
                    <th>Catatan</th>
                    <th>Kategori</th>
                    <th>Metode</th>
                    <th style="text-align:right;">Nominal</th>
                </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
        </table>

        <footer class="report-footer">
            <div class="footer-logos">
                <span class="footer-app-logo"><span class="footer-brand-duit">Duit</span><span class="footer-brand-gue">.Gue</span></span>
                <span class="footer-by">by</span>
                <img src="${escapeHtml(basis64LogoSrc)}" alt="Logo BASIS-64" class="footer-builder-logo" onerror="this.style.display='none'" />
                <span>BASIS-64</span>
            </div>
            <div class="footer-links">
                <a href="https://basis64.com/" target="_blank" rel="noopener noreferrer">https://basis64.com/</a>
                <a href="https://gart.basis64.com/" target="_blank" rel="noopener noreferrer">https://gart.basis64.com/</a>
            </div>
        </footer>

        <script>
            window.onload = function () {
                window.print();
            };
        </script>
    </body>
    </html>
`

        const printWin = window.open('', '_blank', 'width=840,height=640')
        if (!printWin) {
            setFeedback({
                type: 'error',
                message: 'Izinkan pop-up browser untuk mencetak laporan PDF.',
            })
            return
        }

        printWin.document.open()
        printWin.document.write(html)
        printWin.document.close()
        setFeedback({
            type: 'success',
            message: 'Jendela cetak PDF dibuka.',
        })
    }

    const handleExportXlsx = () => {
        if (!activeWallet) {
            setFeedback({
                type: 'error',
                message: 'Pilih dompet terlebih dahulu untuk mengunduh XLSX.',
            })
            return
        }

        try {
            const records = activeWallet.records ?? []
            const { income, outcome, balance } = summarizeRecords(records)

            const headerRow = `
                <Row>
                    <Cell><Data ss:Type="String">No</Data></Cell>
                    <Cell><Data ss:Type="String">Tanggal &amp; Jam</Data></Cell>
                    <Cell><Data ss:Type="String">Tipe</Data></Cell>
                    <Cell><Data ss:Type="String">Kategori</Data></Cell>
                    <Cell><Data ss:Type="String">Catatan</Data></Cell>
                    <Cell><Data ss:Type="String">Metode</Data></Cell>
                    <Cell><Data ss:Type="String">Nominal (IDR)</Data></Cell>
                </Row>
            `

            const dataRows = records
                .map((rec, index) => {
                    const signedAmount =
                        rec.type === 'outcome' ? -Math.abs(Number(rec.amount || 0)) : Math.abs(Number(rec.amount || 0))
                    return `
                        <Row>
                            <Cell><Data ss:Type="Number">${index + 1}</Data></Cell>
                            <Cell><Data ss:Type="String">${escapeXml(formatRecordDate(rec.datetime))}</Data></Cell>
                            <Cell><Data ss:Type="String">${escapeXml(rec.type === 'income' ? 'Pemasukan' : 'Pengeluaran')}</Data></Cell>
                            <Cell><Data ss:Type="String">${escapeXml(rec.category)}</Data></Cell>
                            <Cell><Data ss:Type="String">${escapeXml(rec.name)}</Data></Cell>
                            <Cell><Data ss:Type="String">${escapeXml(rec.method)}</Data></Cell>
                            <Cell><Data ss:Type="Number">${signedAmount}</Data></Cell>
                        </Row>
                    `
                })
                .join('')

            const summaryRows = `
                <Row />
                <Row>
                    <Cell><Data ss:Type="String">Total Pemasukan</Data></Cell>
                    <Cell><Data ss:Type="Number">${income}</Data></Cell>
                </Row>
                <Row>
                    <Cell><Data ss:Type="String">Total Pengeluaran</Data></Cell>
                    <Cell><Data ss:Type="Number">${outcome}</Data></Cell>
                </Row>
                <Row>
                    <Cell><Data ss:Type="String">Sisa Saldo</Data></Cell>
                    <Cell><Data ss:Type="Number">${balance}</Data></Cell>
                </Row>
            `

            const workbookXml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="Laporan Keuangan">
  <Table>
   ${headerRow}
   ${dataRows}
   ${summaryRows}
  </Table>
 </Worksheet>
</Workbook>`

            const blob = new Blob([workbookXml], {
                type: 'application/vnd.ms-excel;charset=utf-8;',
            })
            const url = URL.createObjectURL(blob)
            const safeWalletSlug = activeWallet.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '') || 'dompet'

            const anchor = document.createElement('a')
            anchor.href = url
            anchor.download = `laporan-${safeWalletSlug}-${Date.now()}.xlsx`
            document.body.appendChild(anchor)
            anchor.click()
            anchor.remove()
            URL.revokeObjectURL(url)

            setFeedback({
                type: 'success',
                message: 'Laporan XLSX berhasil diunduh.',
            })
        } catch {
            setFeedback({
                type: 'error',
                message: 'Gagal membuat laporan XLSX.',
            })
        }
    }

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (!file) return

        try {
            const text = await file.text()
            const parsed = JSON.parse(text) as unknown

            let incoming: Record<string, Wallet> = {}
            if (
                parsed &&
                typeof parsed === 'object' &&
                'wallets' in parsed &&
                parsed.wallets &&
                typeof parsed.wallets === 'object'
            ) {
                incoming = parsed.wallets as Record<string, Wallet>
            } else if (parsed && typeof parsed === 'object') {
                incoming = parsed as Record<string, Wallet>
            }

            const keys = Object.keys(incoming)
            if (keys.length === 0) {
                setFeedback({
                    type: 'error',
                    message: 'File data tidak memuat dompet yang valid.',
                })
                return
            }

            importWalletsAppend(incoming)
            setFeedback({
                type: 'success',
                message: `${keys.length} dompet berhasil ditambahkan.`,
            })
        } catch {
            setFeedback({
                type: 'error',
                message: 'File tidak valid atau rusak.',
            })
        }
    }

    const handleSaveRename = (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedWalletId || !walletNameInput.trim()) return

        renameWallet(selectedWalletId, walletNameInput.trim())
        setRenaming(false)
        setFeedback({
            type: 'success',
            message: 'Nama dompet diperbarui.',
        })
    }

    const handleConfirmDelete = () => {
        if (!selectedWalletId) return
        deleteWallet(selectedWalletId)
        setConfirmDelete(false)
        onClose()
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu Dompet"
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4"
        >
            <Overlay />
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm bg-white text-neutral-900 border border-blue-900 shadow-2xl overflow-hidden"
            >
                {/* Header */}
                <header className="bg-blue-900 text-white px-4 h-13 flex items-center justify-between">
                    <div className="min-w-0">
                        <p className="text-[10px] font-medium text-blue-200 uppercase tracking-wider">
                            Menu Dompet
                        </p>
                        <h2 className="text-sm font-semibold tracking-tight truncate">
                            {activeWallet?.name ?? 'Tidak ada dompet terpilih'}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Keluar menu"
                        className="p-1.5 -mr-1.5 text-white hover:text-white hover:bg-white/20 bg-white/10 border border-white/10 transition cursor-pointer"
                    >
                        <BsXLg className="w-4 h-4" />
                    </button>
                </header>

                {/* Feedback */}
                {feedback && (
                    <div
                        role="status"
                        aria-live="polite"
                        className={`mx-4 mt-3 px-3 py-2 text-xs font-medium ${feedback.type === 'success'
                            ? 'bg-blue-50 text-blue-900 border border-blue-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                    >
                        {feedback.message}
                    </div>
                )}

                {/* Form Ganti Nama Wallet */}
                {renaming && activeWallet && (
                    <form
                        onSubmit={handleSaveRename}
                        className="mx-4 mt-3 p-3 bg-neutral-50 border border-neutral-200 space-y-2"
                    >
                        <label className="block text-[11px] font-semibold text-neutral-600">
                            Nama Dompet Baru
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={walletNameInput}
                                onChange={(e) => setWalletNameInput(e.target.value)}
                                autoFocus
                                className="flex-1 px-2.5 py-1.5 border border-neutral-300 bg-white text-xs font-medium text-neutral-900 outline-none focus:border-blue-900"
                            />
                            <button
                                type="submit"
                                className="inline-flex items-center gap-1 px-3 py-2 bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold transition cursor-pointer"
                            >
                                <Check className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </form>
                )}

                {/* Konfirmasi Hapus Wallet */}
                {confirmDelete && activeWallet && (
                    <div className="mx-4 mt-3 p-3 bg-rose-50 border border-rose-200 space-y-2.5">
                        <p className="text-xs font-medium text-rose-800">
                            Hapus dompet <span className="font-bold">{activeWallet.name}</span>{' '}
                            beserta seluruh transaksinya?
                        </p>
                        <div className="flex items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setConfirmDelete(false)}
                                className="px-2.5 py-1.5 bg-white border border-neutral-300 text-neutral-700 text-xs font-medium hover:bg-neutral-100 transition cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition cursor-pointer"
                            >
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                )}

                {/* Daftar Aksi */}
                <div className="p-3 space-y-1 max-h-[65vh] overflow-y-auto text-xs sm:text-sm">
                    <button
                        type="button"
                        onClick={() => {
                            onClose()
                            onOpenAnalytics()
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-left font-medium text-neutral-800 hover:bg-neutral-100 transition cursor-pointer"
                    >
                        <BarChart3 className="w-4 h-4 text-blue-900 shrink-0" />
                        <span>Analisis</span>
                    </button>

                    <button
                        type="button"
                        disabled={!activeWallet}
                        onClick={handlePrintPdf}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-left font-medium text-neutral-800 hover:bg-neutral-100 disabled:opacity-40 transition cursor-pointer"
                    >
                        <FileText className="w-4 h-4 text-blue-900 shrink-0" />
                        <span>Cetak Laporan (PDF)</span>
                    </button>

                    <button
                        type="button"
                        disabled={!activeWallet}
                        onClick={handleExportXlsx}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-left font-medium text-neutral-800 hover:bg-neutral-100 disabled:opacity-40 transition cursor-pointer"
                    >
                        <FileSpreadsheet className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>Cetak Laporan (XLSX)</span>
                    </button>

                    <button
                        type="button"
                        onClick={handleExportJson}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-left font-medium text-neutral-800 hover:bg-neutral-100 transition cursor-pointer"
                    >
                        <Download className="w-4 h-4 text-neutral-600 shrink-0" />
                        <span>Ekspor JSON</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-left font-medium text-neutral-800 hover:bg-neutral-100 transition cursor-pointer"
                    >
                        <Upload className="w-4 h-4 text-neutral-600 shrink-0" />
                        <span>Import JSON</span>
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/json,.json"
                        onChange={handleFileChange}
                        className="hidden"
                    />

                    <button
                        type="button"
                        disabled={!activeWallet}
                        onClick={() => {
                            setConfirmDelete(false)
                            setRenaming((prev) => !prev)
                            if (activeWallet) setWalletNameInput(activeWallet.name)
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-left font-medium text-neutral-800 hover:bg-neutral-100 disabled:opacity-40 transition cursor-pointer"
                    >
                        <Pencil className="w-4 h-4 text-neutral-600 shrink-0" />
                        <span>Ganti Nama Wallet</span>
                    </button>

                    <button
                        type="button"
                        disabled={!activeWallet}
                        onClick={() => {
                            setRenaming(false)
                            setConfirmDelete((prev) => !prev)
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-left font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-40 transition cursor-pointer"
                    >
                        <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>Hapus Wallet</span>
                    </button>

                    <div className="my-1.5 border-t border-neutral-200" />

                    <button
                        type="button"
                        onClick={() => {
                            onClose()
                            onOpenDonation?.()
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-left font-medium text-neutral-800 hover:bg-neutral-100 transition cursor-pointer"
                    >
                        <Coffee className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Donasi</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            onClose()
                            onOpenFeedback?.()
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-left font-medium text-neutral-800 hover:bg-neutral-100 transition cursor-pointer"
                    >
                        <MessageSquareHeart className="w-4 h-4 text-blue-900 shrink-0" />
                        <span>Feedback</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            onClose()
                            onOpenAbout?.()
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-left font-medium text-neutral-800 hover:bg-neutral-100 transition cursor-pointer"
                    >
                        <Info className="w-4 h-4 text-neutral-600 shrink-0" />
                        <span>About</span>
                    </button>
                </div>

                {/* Footer Keluar Menu */}
                <div className="px-3 py-2.5 bg-neutral-50 border-t border-neutral-200">
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full py-2 px-3 bg-neutral-200 hover:bg-neutral-300 text-neutral-900 text-xs sm:text-sm font-semibold transition cursor-pointer"
                    >
                        Keluar Menu
                    </button>
                </div>
            </div>
        </div>
    )
}