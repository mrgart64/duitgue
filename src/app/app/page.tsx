'use client'

import { useState, useEffect, useRef } from 'react'
import BalanceCard from './components/ui/BalanceCard'
import TransactionList, {
  type TransactionRecord,
  type TransactionType,
} from './components/ui/TransactionList'
import BalanceCardBackground from './components/ui/CardBackground'
import BottomTransactionBar from './components/ui/FloatingTransactionActions'
import TransactionFormModal from './components/layout/TransactionFormModal'
import TransactionEditModal from './components/layout/TransactionEditModal'
import WalletMenuModal from './components/layout/WalletMenuModal'
import CreateWalletModal from './components/layout/CreateWalletModal'
import FinancialAnalyticsModal from './components/layout/FinancialAnalyticsModal'
import DonationModal from './components/layout/DonationModal'
import FeedbackModal from './components/layout/FeedbackModal'
import AboutModal from './components/layout/AboutModal'
import SupportPromptModal from './components/layout/SupportPromptModal'
import { useWalletStore } from '@/store/useWalletStore'

const OPEN_COUNT_STORAGE_KEY = 'duitgue_support_prompt_open_count'
const SUPPORT_PROMPT_INTERVAL = 10

function consumeShouldShowEveryNVisits(everyN = SUPPORT_PROMPT_INTERVAL): boolean {
  if (typeof window === 'undefined' || everyN <= 0) return false

  try {
    const raw = window.localStorage.getItem(OPEN_COUNT_STORAGE_KEY)
    const prevCount = raw ? Number.parseInt(raw, 10) : 0
    const nextCount = Number.isFinite(prevCount) && prevCount >= 0 ? prevCount + 1 : 1
    window.localStorage.setItem(OPEN_COUNT_STORAGE_KEY, String(nextCount))
    return nextCount % everyN === 0
  } catch {
    return false
  }
}

export default function Home() {
  const wallets = useWalletStore((s) => s.wallets)

  const [hydrated, setHydrated] = useState<boolean>(false)
  const hasEvaluatedStartupRef = useRef(false)

  const [addModalOpen, setAddModalOpen] = useState(false)
  const [addModalType, setAddModalType] = useState<TransactionType>('outcome')

  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<TransactionRecord | null>(null)

  const [menuOpen, setMenuOpen] = useState(false)
  const [createWalletOpen, setCreateWalletOpen] = useState(false)
  const [analyticsOpen, setAnalyticsOpen] = useState(false)
  const [donationOpen, setDonationOpen] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [supportPromptOpen, setSupportPromptOpen] = useState(false)

  const validWalletEntries = Object.entries(wallets ?? {}).filter(
    ([, wallet]) => wallet && typeof wallet.name === 'string'
  )
  const isWalletEmpty = hydrated && validWalletEntries.length === 0

  useEffect(() => {
    let active = true

    const syncHydration = () => {
      if (active) setHydrated(true)
    }

    if (useWalletStore.persist?.hasHydrated?.()) {
      syncHydration()
      return () => {
        active = false
      }
    }

    const unsub = useWalletStore.persist?.onFinishHydration?.(syncHydration)
    const fallbackTimer = window.setTimeout(syncHydration, 300)

    return () => {
      active = false
      unsub?.()
      window.clearTimeout(fallbackTimer)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return

    if (isWalletEmpty) {
      setSupportPromptOpen(false)
      setCreateWalletOpen(true)
      return
    }

    setCreateWalletOpen(false)

    if (hasEvaluatedStartupRef.current) return
    hasEvaluatedStartupRef.current = true

    const shouldOpen = consumeShouldShowEveryNVisits(SUPPORT_PROMPT_INTERVAL)
    if (!shouldOpen) return

    const timer = window.setTimeout(() => {
      setSupportPromptOpen(true)
    }, 600)

    return () => window.clearTimeout(timer)
  }, [hydrated, isWalletEmpty])

  const handleOpenAddModal = (type: TransactionType) => {
    setAddModalType(type)
    setAddModalOpen(true)
  }

  const handleCloseAddModal = () => {
    setAddModalOpen(false)
  }

  const handleOpenEditModal = (item: TransactionRecord) => {
    setEditingTransaction(item)
    setEditModalOpen(true)
  }

  const handleCloseEditModal = () => {
    setEditModalOpen(false)
    setEditingTransaction(null)
  }

  return (
    /* Kunci tinggi seluruh halaman sesuai layar & matikan scroll */
    <div className="h-dvh overflow-hidden flex flex-col">
      <BalanceCardBackground />
      <div className="w-full max-w-7xl mx-auto">
        <BalanceCard
          onAddIncome={() => handleOpenAddModal('income')}
          onAddOutcome={() => handleOpenAddModal('outcome')}
          onOpenCreateWallet={() => setCreateWalletOpen(true)}
          onOpenManageWallet={() => setMenuOpen(true)}
        />
      </div>

      {/* Container balance & transaksi ikut terkunci dan terpotong jika melebihi sisa layar */}
      <div className="px-2 pt-2 space-y-2 flex-1 bg-white z-5 border-t border-neutral-200 overflow-clip shadow-[0_-2px_4px_rgba(15,23,42,0.06)]">
        <div className="w-full max-w-7xl mx-auto h-full">
          <TransactionList onSelect={handleOpenEditModal} />
        </div>
      </div>

      <BottomTransactionBar
        onAddIncome={() => handleOpenAddModal('income')}
        onAddOutcome={() => handleOpenAddModal('outcome')}
        onOpenSettings={() => setMenuOpen(true)}
      />

      <TransactionFormModal
        open={addModalOpen}
        initialType={addModalType}
        onClose={handleCloseAddModal}
      />

      <TransactionEditModal
        open={editModalOpen}
        transaction={editingTransaction}
        onClose={handleCloseEditModal}
      />

      <WalletMenuModal
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onOpenAnalytics={() => setAnalyticsOpen(true)}
        onOpenDonation={() => setDonationOpen(true)}
        onOpenFeedback={() => setFeedbackOpen(true)}
        onOpenAbout={() => setAboutOpen(true)}
      />

      <CreateWalletModal
        open={createWalletOpen || isWalletEmpty}
        unskippable={isWalletEmpty}
        onCreated={() => {
          setCreateWalletOpen(false)
        }}
        onClose={() => {
          setCreateWalletOpen(false)
        }}
      />

      <FinancialAnalyticsModal
        open={analyticsOpen}
        onClose={() => setAnalyticsOpen(false)}
      />

      <DonationModal
        open={donationOpen}
        onClose={() => setDonationOpen(false)}
      />

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
      />

      <AboutModal
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
      />

      <SupportPromptModal
        open={supportPromptOpen}
        onClose={() => setSupportPromptOpen(false)}
        onOpenDonation={() => setDonationOpen(true)}
        onOpenFeedback={() => setFeedbackOpen(true)}
      />
    </div>
  )
}
