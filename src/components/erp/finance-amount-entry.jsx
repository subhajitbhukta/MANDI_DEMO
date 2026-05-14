
import React, { useState, useMemo, useCallback } from 'react'
import {
  Plus, Trash2, Save, Search, Filter, X, IndianRupee,
  CalendarDays, Landmark, Wallet, Banknote, CreditCard,
  TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight,
  Clock, Eye, Edit3, Hash, FileText, User, CircleDollarSign,
  ChevronDown, ChevronUp, ChevronRight, AlertCircle,
  Building2, Phone, BadgeCheck, Timer, PiggyBank,
  ArrowRightLeft, BanknoteIcon, QrCode, StickyNote,
} from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Collapsible, CollapsibleContent, CollapsibleTrigger,
} from '@/components/ui/collapsible'

import { financeParties, financeAmountEntries, financeVaddiWithdrawals, financeAmountWithdrawals } from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'
import { useTranslation } from '@/lib/i18n/use-translation'

// ── Helpers ────────────────────────────────────────────────────────────────

const formatINR = (n) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })

const formatINRDecimal = (n) =>
  '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const todayStr = () => new Date().toISOString().split('T')[0]

const fmtDate = (d) => {
  if (!d) return '—'
  const dt = new Date(d)
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })
}

// ── Payment mode config ────────────────────────────────────────────────────

const paymentModeConfig = {
  Cash: {
    icon: Banknote,
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
    label: 'Cash',
  },
  Bank: {
    icon: Building2,
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    border: 'border-sky-200',
    dot: 'bg-sky-500',
    label: 'Bank',
  },
  UPI: {
    icon: QrCode,
    bg: 'bg-violet-50',
    text: 'text-violet-700',
    border: 'border-violet-200',
    dot: 'bg-violet-500',
    label: 'UPI',
  },
}

// ── Vaddi type config ──────────────────────────────────────────────────────

const vaddiTypeConfig = {
  Monthly: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  Quarterly: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
  },
  Custom: {
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-200',
    dot: 'bg-purple-500',
  },
}

// ── Main Component ─────────────────────────────────────────────────────────

export default function FinanceAmountEntry() {
  const { currentUser } = useAppStore()
  const t = useTranslation()

  // ── State: Entries list (mutable copy) ─────────────────────────────────
  const [entryList, setEntryList] = useState(() =>
    financeAmountEntries.map((e) => ({ ...e }))
  )

  const [tab, setTab] = useState('list')

  // ── Filter state ───────────────────────────────────────────────────────
  const [filterParty, setFilterParty] = useState('all')
  const [filterPaymentMode, setFilterPaymentMode] = useState('all')
  const [filterDateFrom, setFilterDateFrom] = useState('')
  const [filterDateTo, setFilterDateTo] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  // ── Selected party for timeline ────────────────────────────────────────
  const [selectedPartyId, setSelectedPartyId] = useState('')
  const [timelineOpen, setTimelineOpen] = useState(false)

  // ── Form state ─────────────────────────────────────────────────────────
  const [formEntryDate, setFormEntryDate] = useState(todayStr())
  const [formPartyId, setFormPartyId] = useState('')
  const [formAmountGiven, setFormAmountGiven] = useState('')
  const [formRoiPct, setFormRoiPct] = useState('')
  const [formVaddiStartDate, setFormVaddiStartDate] = useState('')
  const [formVaddiType, setFormVaddiType] = useState('')
  const [formPaymentMode, setFormPaymentMode] = useState('Cash')
  const [formReferenceNumber, setFormReferenceNumber] = useState('')
  const [formRemarks, setFormRemarks] = useState('')

  // ── Edit state ─────────────────────────────────────────────────────────
  const [editingId, setEditingId] = useState(null)
  const [editEntryDate, setEditEntryDate] = useState('')
  const [editAmountGiven, setEditAmountGiven] = useState('')
  const [editRoiPct, setEditRoiPct] = useState('')
  const [editVaddiStartDate, setEditVaddiStartDate] = useState('')
  const [editVaddiType, setEditVaddiType] = useState('')
  const [editPaymentMode, setEditPaymentMode] = useState('')
  const [editReferenceNumber, setEditReferenceNumber] = useState('')
  const [editRemarks, setEditRemarks] = useState('')

  // ── Selected party for form (auto-fill) ────────────────────────────────
  const selectedFormParty = useMemo(
    () => financeParties.find((p) => p.id === formPartyId),
    [formPartyId]
  )

  // ── Auto-fill vaddi details when party changes ────────────────────────
  const handleFormPartyChange = useCallback((partyId) => {
    setFormPartyId(partyId)
    const party = financeParties.find((p) => p.id === partyId)
    if (party) {
      setFormRoiPct(String(party.roiPct))
      setFormVaddiType(party.vaddiType)
    } else {
      setFormRoiPct('')
      setFormVaddiType('')
    }
  }, [])

  // ── Filtered entries ───────────────────────────────────────────────────
  const filteredEntries = useMemo(() => {
    let result = [...entryList]
    if (filterParty !== 'all') result = result.filter((e) => e.partyId === filterParty)
    if (filterPaymentMode !== 'all') result = result.filter((e) => e.paymentMode === filterPaymentMode)
    if (filterDateFrom) result = result.filter((e) => e.entryDate >= filterDateFrom)
    if (filterDateTo) result = result.filter((e) => e.entryDate <= filterDateTo)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (e) =>
          e.partyName.toLowerCase().includes(q) ||
          e.referenceNumber.toLowerCase().includes(q) ||
          e.remarks.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.paymentMode.toLowerCase().includes(q) ||
          e.vaddiType.toLowerCase().includes(q)
      )
    }
    result.sort((a, b) => {
      const dateDiff = b.entryDate.localeCompare(a.entryDate)
      if (dateDiff !== 0) return dateDiff
      return b.id.localeCompare(a.id)
    })
    return result
  }, [entryList, filterParty, filterPaymentMode, filterDateFrom, filterDateTo, searchQuery])

  // ── Summary calculations ───────────────────────────────────────────────
  const summary = useMemo(() => {
    const totalAmount = entryList.reduce((s, e) => s + e.amountGiven, 0)
    const totalWithdrawn = financeAmountWithdrawals.reduce((s, w) => s + w.withdrawalAmount, 0)
    const totalVaddiWithdrawn = financeVaddiWithdrawals.reduce((s, w) => s + w.vaddiAmount, 0)
    const currentBalance = totalAmount - totalWithdrawn

    // Calculate pending vaddi (simplified: sum of monthly vaddi per active entry from vaddiStartDate to now)
    let pendingVaddi = 0
    const now = new Date()
    entryList.forEach((entry) => {
      const party = financeParties.find((p) => p.id === entry.partyId)
      if (!party || !party.active) return
      const vaddiStart = new Date(entry.vaddiStartDate)
      if (vaddiStart > now) return
      const diffMs = now - vaddiStart
      const diffMonths = diffMs / (1000 * 60 * 60 * 24 * 30.44)
      let periods = 0
      if (entry.vaddiType === 'Monthly') {
        periods = Math.floor(diffMonths)
      } else if (entry.vaddiType === 'Quarterly') {
        periods = Math.floor(diffMonths / 3)
      } else {
        periods = Math.floor(diffMonths)
      }
      const expectedVaddi = (entry.amountGiven * entry.roiPct / 100) * periods
      // Subtract vaddi already withdrawn for this entry's party
      const withdrawnForParty = financeVaddiWithdrawals
        .filter((w) => w.partyId === entry.partyId)
        .reduce((s, w) => s + w.vaddiAmount, 0)
      // Proportionally subtract (simplified)
      const partyTotalGiven = entryList
        .filter((e) => e.partyId === entry.partyId)
        .reduce((s, e) => s + e.amountGiven, 0)
      const entryProportion = partyTotalGiven > 0 ? entry.amountGiven / partyTotalGiven : 1
      const entryWithdrawn = withdrawnForParty * entryProportion
      pendingVaddi += Math.max(0, expectedVaddi - entryWithdrawn)
    })

    const netBalance = currentBalance + pendingVaddi

    return {
      totalAmount,
      totalWithdrawn,
      currentBalance,
      pendingVaddi: Math.round(pendingVaddi),
      netBalance: Math.round(netBalance),
      numEntries: entryList.length,
      activeParties: new Set(entryList.filter((e) => {
        const p = financeParties.find((fp) => fp.id === e.partyId)
        return p && p.active
      }).map((e) => e.partyId)).size,
    }
  }, [entryList])

  // ── Timeline data for selected party ───────────────────────────────────
  const timelineData = useMemo(() => {
    if (!selectedPartyId) return []
    const partyEntries = entryList
      .filter((e) => e.partyId === selectedPartyId)
      .map((e) => ({ ...e, type: 'amount_given', sortDate: e.entryDate }))
    const partyVaddiWithdrawals = financeVaddiWithdrawals
      .filter((w) => w.partyId === selectedPartyId)
      .map((w) => ({
        id: w.id,
        date: w.withdrawalDate || w.entryDate,
        sortDate: w.withdrawalDate || w.entryDate,
        type: 'vaddi_withdrawal',
        amount: w.vaddiAmount,
        paymentMode: w.paymentMode,
        remarks: w.remarks,
        partyName: w.partyName,
      }))
    const partyAmountWithdrawals = financeAmountWithdrawals
      .filter((w) => w.partyId === selectedPartyId)
      .map((w) => ({
        id: w.id,
        date: w.withdrawalDate,
        sortDate: w.withdrawalDate,
        type: 'amount_withdrawal',
        amount: w.withdrawalAmount,
        paymentMode: w.paymentMode,
        remarks: w.notes,
        partyName: w.partyName,
        isFullSettlement: w.isFullSettlement,
        remainingBalance: w.remainingBalance,
      }))

    const all = [...partyEntries, ...partyVaddiWithdrawals, ...partyAmountWithdrawals]
    all.sort((a, b) => a.sortDate.localeCompare(b.sortDate))
    return all
  }, [selectedPartyId, entryList])

  // ── Party-wise summary for selected party ──────────────────────────────
  const partySummary = useMemo(() => {
    if (!selectedPartyId) return null
    const party = financeParties.find((p) => p.id === selectedPartyId)
    if (!party) return null
    const totalGiven = entryList
      .filter((e) => e.partyId === selectedPartyId)
      .reduce((s, e) => s + e.amountGiven, 0)
    const totalVaddiWithdrawn = financeVaddiWithdrawals
      .filter((w) => w.partyId === selectedPartyId)
      .reduce((s, w) => s + w.vaddiAmount, 0)
    const totalAmountWithdrawn = financeAmountWithdrawals
      .filter((w) => w.partyId === selectedPartyId)
      .reduce((s, w) => s + w.withdrawalAmount, 0)
    const balance = totalGiven - totalAmountWithdrawn
    const currentRoi = party.roiPct
    const monthlyVaddi = Math.round(balance * currentRoi / 100)
    return {
      party,
      totalGiven,
      totalVaddiWithdrawn,
      totalAmountWithdrawn,
      balance,
      currentRoi,
      monthlyVaddi,
    }
  }, [selectedPartyId, entryList])

  // ── Form handlers ──────────────────────────────────────────────────────
  const resetForm = useCallback(() => {
    setFormEntryDate(todayStr())
    setFormPartyId('')
    setFormAmountGiven('')
    setFormRoiPct('')
    setFormVaddiStartDate('')
    setFormVaddiType('')
    setFormPaymentMode('Cash')
    setFormReferenceNumber('')
    setFormRemarks('')
  }, [])

  const handleAddEntry = useCallback(() => {
    if (!formPartyId || !formAmountGiven) return
    const party = financeParties.find((p) => p.id === formPartyId)
    const newId = `FAE${String(entryList.length + 1).padStart(3, '0')}`
    const newEntry = {
      id: newId,
      entryDate: formEntryDate,
      partyId: formPartyId,
      partyName: party?.name || '',
      amountGiven: Number(formAmountGiven),
      roiPct: Number(formRoiPct) || party?.roiPct || 0,
      vaddiStartDate: formVaddiStartDate || formEntryDate,
      vaddiType: formVaddiType || party?.vaddiType || 'Monthly',
      paymentMode: formPaymentMode,
      referenceNumber: formReferenceNumber,
      remarks: formRemarks,
    }
    setEntryList((prev) => [...prev, newEntry])
    resetForm()
    setTab('list')
  }, [formEntryDate, formPartyId, formAmountGiven, formRoiPct, formVaddiStartDate, formVaddiType, formPaymentMode, formReferenceNumber, formRemarks, entryList.length, resetForm])

  const handleDelete = useCallback((id) => {
    setEntryList((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const handleEditStart = useCallback((entry) => {
    setEditingId(entry.id)
    setEditEntryDate(entry.entryDate)
    setEditAmountGiven(entry.amountGiven)
    setEditRoiPct(entry.roiPct)
    setEditVaddiStartDate(entry.vaddiStartDate)
    setEditVaddiType(entry.vaddiType)
    setEditPaymentMode(entry.paymentMode)
    setEditReferenceNumber(entry.referenceNumber)
    setEditRemarks(entry.remarks)
  }, [])

  const handleEditSave = useCallback((id) => {
    setEntryList((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              entryDate: editEntryDate,
              amountGiven: Number(editAmountGiven),
              roiPct: Number(editRoiPct),
              vaddiStartDate: editVaddiStartDate,
              vaddiType: editVaddiType,
              paymentMode: editPaymentMode,
              referenceNumber: editReferenceNumber,
              remarks: editRemarks,
            }
          : e
      )
    )
    setEditingId(null)
  }, [editEntryDate, editAmountGiven, editRoiPct, editVaddiStartDate, editVaddiType, editPaymentMode, editReferenceNumber, editRemarks])

  const handleEditCancel = useCallback(() => { setEditingId(null) }, [])

  // ── Render helpers ─────────────────────────────────────────────────────

  const PaymentModeBadge = ({ mode }) => {
    const config = paymentModeConfig[mode] || paymentModeConfig.Cash
    const Icon = config.icon
    return (
      <Badge variant="outline" className={`text-[10px] font-medium px-2 py-0.5 gap-1 ${config.bg} ${config.text} ${config.border}`}>
        <Icon className="size-3" />
        {mode}
      </Badge>
    )
  }

  const VaddiTypeBadge = ({ type }) => {
    const config = vaddiTypeConfig[type] || vaddiTypeConfig.Monthly
    return (
      <Badge variant="outline" className={`text-[10px] font-medium px-2 py-0.5 gap-1 ${config.bg} ${config.text} ${config.border}`}>
        <span className={`size-1.5 rounded-full ${config.dot}`} />
        {type}
      </Badge>
    )
  }

  // ────────────────────────────────────────────────────────────────────────
  // RENDER
  // ────────────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#C4652A] to-[#D4A03C] shadow-lg shadow-[#C4652A]/20">
            <Landmark className="size-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {t('finance.amountEntry')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t('app.companyName')} — {t('finance.godifinanceManagement')}
            </p>
          </div>
        </div>
        <Badge variant="outline" className="w-fit gap-1.5 text-xs border-amber-200 text-amber-800 bg-amber-50/50 px-3 py-1.5">
          <span className="size-2 rounded-full bg-[#C4652A] animate-pulse" />
          {summary.numEntries} {t('common.entries')} &middot; {formatINR(summary.totalAmount)}
        </Badge>
      </div>

      {/* ── Summary Cards (always visible) ───────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <Card className="rounded-xl border border-amber-100/50 shadow-sm bg-gradient-to-br from-amber-50/60 to-orange-50/40 hover:shadow-md transition-shadow">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-amber-200/60">
              <IndianRupee className="size-5 text-amber-700" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">{t('finance.totalAmount')}</p>
              <p className="text-lg font-bold font-mono tabular-nums text-amber-800">{formatINR(summary.totalAmount)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-amber-100/50 shadow-sm bg-gradient-to-br from-red-50/40 to-orange-50/30 hover:shadow-md transition-shadow">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-100 to-red-200/60">
              <ArrowDownRight className="size-5 text-red-600" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">{t('finance.totalWithdrawn')}</p>
              <p className="text-lg font-bold font-mono tabular-nums text-red-700">{formatINR(summary.totalWithdrawn)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-amber-100/50 shadow-sm bg-gradient-to-br from-emerald-50/40 to-green-50/30 hover:shadow-md transition-shadow">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200/60">
              <Wallet className="size-5 text-emerald-700" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">{t('finance.balance')}</p>
              <p className="text-lg font-bold font-mono tabular-nums text-emerald-800">{formatINR(summary.currentBalance)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-amber-100/50 shadow-sm bg-gradient-to-br from-sky-50/40 to-blue-50/30 hover:shadow-md transition-shadow">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-100 to-sky-200/60">
              <TrendingUp className="size-5 text-sky-700" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">{t('finance.pendingVaddi')}</p>
              <p className="text-lg font-bold font-mono tabular-nums text-sky-800">{formatINR(summary.pendingVaddi)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-amber-100/50 shadow-sm bg-gradient-to-br from-[#3D2B1F]/5 to-amber-50/30 hover:shadow-md transition-shadow">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#3D2B1F]/10 to-[#8B4513]/10">
              <PiggyBank className="size-5 text-[#3D2B1F]" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">{t('finance.netBalance')}</p>
              <p className="text-lg font-bold font-mono tabular-nums text-[#3D2B1F]">{formatINR(summary.netBalance)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────── */}
      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList className="bg-amber-50/60 border border-amber-100/60 p-1">
          <TabsTrigger value="list" className="gap-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#3D2B1F] data-[state=active]:to-[#8B4513] data-[state=active]:text-white data-[state=active]:shadow-md rounded-md px-4">
            <CircleDollarSign className="size-4" />
            {t('finance.amountList')}
          </TabsTrigger>
          <TabsTrigger value="add" className="gap-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#3D2B1F] data-[state=active]:to-[#8B4513] data-[state=active]:text-white data-[state=active]:shadow-md rounded-md px-4">
            <Plus className="size-4" />
            {t('finance.addAmount')}
          </TabsTrigger>
        </TabsList>

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 1 — AMOUNT LIST
            ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="list" className="space-y-4">
          {/* Filters Card */}
          <Card className="rounded-xl border border-amber-100/50 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Filter className="size-4 text-[#8B4513]" />
                <span className="text-sm font-semibold text-[#3D2B1F]">{t('finance.filters')}</span>
              </div>
              <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
                <div className="w-full sm:w-auto flex-1 space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('common.search')}</Label>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder={t('finance.searchParty')}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-9 pl-9 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                    />
                  </div>
                </div>
                <div className="w-full sm:w-[200px] space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('finance.partyName')}</Label>
                  <Select value={filterParty} onValueChange={setFilterParty}>
                    <SelectTrigger className="h-9 border-amber-200/60">
                      <SelectValue placeholder={t('common.all')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('common.allParties')}</SelectItem>
                      {financeParties.filter((p) => p.active).map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-full sm:w-[160px] space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('common.paymentMode')}</Label>
                  <Select value={filterPaymentMode} onValueChange={setFilterPaymentMode}>
                    <SelectTrigger className="h-9 border-amber-200/60">
                      <SelectValue placeholder={t('common.all')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('common.all')}</SelectItem>
                      <SelectItem value="Cash">{t('common.cash')}</SelectItem>
                      <SelectItem value="Bank">{t('common.bank')}</SelectItem>
                      <SelectItem value="UPI">{t('common.upi')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-full sm:w-[140px] space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('common.from')}</Label>
                  <Input type="date" value={filterDateFrom} onChange={(e) => setFilterDateFrom(e.target.value)} className="h-9 border-amber-200/60" />
                </div>
                <div className="w-full sm:w-[140px] space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('common.to')}</Label>
                  <Input type="date" value={filterDateTo} onChange={(e) => setFilterDateTo(e.target.value)} className="h-9 border-amber-200/60" />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 gap-1 text-muted-foreground hover:bg-amber-50"
                  onClick={() => {
                    setFilterParty('all')
                    setFilterPaymentMode('all')
                    setFilterDateFrom('')
                    setFilterDateTo('')
                    setSearchQuery('')
                  }}
                >
                  <X className="size-3.5" /> {t('common.clear')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Amount Table */}
          <Card className="rounded-xl border border-amber-100/50 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                    <TableHead className="text-white font-semibold text-xs">{t('common.date')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('finance.partyName')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('common.amount')} ₹</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center">{t('finance.roiPct')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('finance.vaddiStartDate')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center">{t('finance.vaddiType')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center">{t('common.paymentMode')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs hidden xl:table-cell">{t('common.referenceNumber')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs hidden lg:table-cell">{t('common.remarks')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center">{t('common.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEntries.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="h-32 text-center text-muted-foreground">
                        <div className="flex flex-col items-center gap-2">
                          <Landmark className="size-8 text-muted-foreground/30" />
                          <p className="text-sm">{t('finance.noEntriesFound')}</p>
                          <p className="text-xs text-muted-foreground/60">{t('finance.changeFiltersOrAddEntry')}</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredEntries.map((entry, idx) => {
                      const isEditing = editingId === entry.id

                      if (isEditing) {
                        return (
                          <TableRow key={entry.id} className="bg-amber-50/50">
                            <TableCell>
                              <Input type="date" value={editEntryDate} onChange={(e) => setEditEntryDate(e.target.value)} className="h-8 text-xs border-amber-200/60" />
                            </TableCell>
                            <TableCell className="text-xs font-semibold text-[#3D2B1F]">{entry.partyName}</TableCell>
                            <TableCell>
                              <Input type="number" value={editAmountGiven || ''} onChange={(e) => setEditAmountGiven(Number(e.target.value) || '')} className="h-8 text-xs text-right font-mono tabular-nums border-amber-200/60" />
                            </TableCell>
                            <TableCell>
                              <Input type="number" step="0.25" value={editRoiPct || ''} onChange={(e) => setEditRoiPct(Number(e.target.value) || '')} className="h-8 text-xs text-center border-amber-200/60" />
                            </TableCell>
                            <TableCell>
                              <Input type="date" value={editVaddiStartDate} onChange={(e) => setEditVaddiStartDate(e.target.value)} className="h-8 text-xs border-amber-200/60" />
                            </TableCell>
                            <TableCell>
                              <Select value={editVaddiType} onValueChange={setEditVaddiType}>
                                <SelectTrigger className="h-8 text-xs border-amber-200/60"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Monthly">Monthly</SelectItem>
                                  <SelectItem value="Quarterly">Quarterly</SelectItem>
                                  <SelectItem value="Custom">Custom</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell>
                              <Select value={editPaymentMode} onValueChange={setEditPaymentMode}>
                                <SelectTrigger className="h-8 text-xs border-amber-200/60"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Cash">Cash</SelectItem>
                                  <SelectItem value="Bank">Bank</SelectItem>
                                  <SelectItem value="UPI">UPI</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="hidden xl:table-cell">
                              <Input value={editReferenceNumber} onChange={(e) => setEditReferenceNumber(e.target.value)} className="h-8 text-xs border-amber-200/60" />
                            </TableCell>
                            <TableCell className="hidden lg:table-cell">
                              <Input value={editRemarks} onChange={(e) => setEditRemarks(e.target.value)} className="h-8 text-xs border-amber-200/60" />
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex items-center justify-center gap-0.5">
                                <Button variant="ghost" size="icon" className="size-7 text-emerald-600 hover:bg-emerald-50" onClick={() => handleEditSave(entry.id)}>
                                  <Save className="size-3.5" />
                                </Button>
                                <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:bg-muted" onClick={handleEditCancel}>
                                  <X className="size-3.5" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      }

                      return (
                        <TableRow
                          key={entry.id}
                          className={`group transition-colors cursor-pointer ${idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'} hover:bg-amber-50/40`}
                          onClick={() => {
                            setSelectedPartyId(entry.partyId)
                            setTimelineOpen(true)
                          }}
                        >
                          <TableCell className="text-xs font-medium text-muted-foreground">
                            {fmtDate(entry.entryDate)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#C4652A]/10 text-[10px] font-bold text-[#C4652A]">
                                {entry.partyName.charAt(0)}
                              </div>
                              <div className="flex flex-col">
                                <span className="text-xs font-semibold text-[#3D2B1F]">{entry.partyName}</span>
                                <span className="text-[10px] text-muted-foreground">{entry.partyId}</span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-sm font-bold font-mono tabular-nums text-[#3D2B1F]">{formatINR(entry.amountGiven)}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-800 border-amber-200">
                              {entry.roiPct}%
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {fmtDate(entry.vaddiStartDate)}
                          </TableCell>
                          <TableCell className="text-center">
                            <VaddiTypeBadge type={entry.vaddiType} />
                          </TableCell>
                          <TableCell className="text-center">
                            <PaymentModeBadge mode={entry.paymentMode} />
                          </TableCell>
                          <TableCell className="text-xs font-mono text-muted-foreground hidden xl:table-cell">
                            {entry.referenceNumber || <span className="text-muted-foreground/30">—</span>}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-[150px] truncate hidden lg:table-cell">
                            {entry.remarks || <span className="text-muted-foreground/30">—</span>}
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                              <Button variant="ghost" size="icon" className="size-7 text-[#8B4513] hover:bg-amber-50" onClick={() => handleEditStart(entry)}>
                                <Edit3 className="size-3.5" />
                              </Button>
                              <Button variant="ghost" size="icon" className="size-7 text-red-500 hover:bg-red-50" onClick={() => handleDelete(entry.id)}>
                                <Trash2 className="size-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>

          {/* ── Party Timeline / History View ──────────────────────────────── */}
          {selectedPartyId && (
            <Collapsible open={timelineOpen} onOpenChange={setTimelineOpen}>
              <Card className="rounded-xl border border-amber-100/50 shadow-sm">
                <CollapsibleTrigger asChild>
                  <CardHeader className="pb-0 cursor-pointer hover:bg-amber-50/30 transition-colors rounded-t-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="size-2 rounded-full bg-[#D4A03C]" />
                        <CardTitle className="text-sm text-[#3D2B1F]">
                          <Clock className="size-4 inline mr-1.5 text-[#8B4513]" />
                          {partySummary?.party?.name || ''} — {t('finance.timeline')}
                        </CardTitle>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Badge variant="secondary" className="text-[10px]">{timelineData.length} {t('common.entries')}</Badge>
                        {timelineOpen ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                      </div>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-4 space-y-4">
                    {/* Party Summary Mini-Cards */}
                    {partySummary && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                        <div className="rounded-lg border border-amber-100/50 bg-amber-50/30 p-3">
                          <p className="text-[10px] font-medium text-muted-foreground">{t('finance.totalGiven')}</p>
                          <p className="text-sm font-bold font-mono tabular-nums text-amber-800">{formatINR(partySummary.totalGiven)}</p>
                        </div>
                        <div className="rounded-lg border border-red-100/50 bg-red-50/30 p-3">
                          <p className="text-[10px] font-medium text-muted-foreground">{t('finance.totalWithdrawn')}</p>
                          <p className="text-sm font-bold font-mono tabular-nums text-red-700">{formatINR(partySummary.totalAmountWithdrawn)}</p>
                        </div>
                        <div className="rounded-lg border border-emerald-100/50 bg-emerald-50/30 p-3">
                          <p className="text-[10px] font-medium text-muted-foreground">{t('finance.balanceAmount')}</p>
                          <p className="text-sm font-bold font-mono tabular-nums text-emerald-800">{formatINR(partySummary.balance)}</p>
                        </div>
                        <div className="rounded-lg border border-sky-100/50 bg-sky-50/30 p-3">
                          <p className="text-[10px] font-medium text-muted-foreground">{t('finance.roiPct')}</p>
                          <p className="text-sm font-bold font-mono tabular-nums text-sky-800">{partySummary.currentRoi}%</p>
                        </div>
                        <div className="rounded-lg border border-violet-100/50 bg-violet-50/30 p-3">
                          <p className="text-[10px] font-medium text-muted-foreground">{t('finance.monthlyVaddi')}</p>
                          <p className="text-sm font-bold font-mono tabular-nums text-violet-800">{formatINR(partySummary.monthlyVaddi)}</p>
                        </div>
                        <div className="rounded-lg border border-orange-100/50 bg-orange-50/30 p-3">
                          <p className="text-[10px] font-medium text-muted-foreground">{t('finance.totalVaddiWithdrawn')}</p>
                          <p className="text-sm font-bold font-mono tabular-nums text-orange-700">{formatINR(partySummary.totalVaddiWithdrawn)}</p>
                        </div>
                      </div>
                    )}

                    {/* Party Details */}
                    {partySummary?.party && (
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline" className="gap-1 text-[10px] bg-[#3D2B1F]/5 text-[#3D2B1F] border-[#3D2B1F]/10">
                          <Phone className="size-3" /> {partySummary.party.mobile}
                        </Badge>
                        <Badge variant="outline" className="gap-1 text-[10px] bg-amber-50 text-amber-700 border-amber-200">
                          <User className="size-3" /> {t('finance.reference')}: {partySummary.party.referencePerson}
                        </Badge>
                        <Badge variant="outline" className="gap-1 text-[10px] bg-sky-50 text-sky-700 border-sky-200">
                          <CalendarDays className="size-3" /> {t('finance.startLabel')}: {fmtDate(partySummary.party.startDate)}
                        </Badge>
                        <Badge variant="outline" className={`gap-1 text-[10px] ${partySummary.party.active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                          <BadgeCheck className="size-3" /> {partySummary.party.active ? t('common.active') : t('common.inactive')}
                        </Badge>
                      </div>
                    )}

                    <Separator className="bg-amber-100/50" />

                    {/* Timeline */}
                    <div className="relative ml-4">
                      {/* Vertical line */}
                      <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-[#C4652A]/30 via-[#D4A03C]/20 to-[#8B4513]/10" />
                      
                      {timelineData.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-4">{t('finance.noHistory')}</p>
                      ) : (
                        <div className="space-y-3">
                          {timelineData.map((item, idx) => {
                            const isAmountGiven = item.type === 'amount_given'
                            const isVaddiWithdrawal = item.type === 'vaddi_withdrawal'
                            const isAmountWithdrawal = item.type === 'amount_withdrawal'

                            let dotColor = 'bg-emerald-500'
                            let iconBg = 'bg-emerald-100'
                            let iconColor = 'text-emerald-600'
                            let label = ''
                            let amountPrefix = '+'

                            if (isAmountGiven) {
                              dotColor = 'bg-emerald-500'
                              iconBg = 'bg-emerald-100'
                              iconColor = 'text-emerald-600'
                              label = t('finance.amountGivenTimeline')
                              amountPrefix = '+'
                            } else if (isVaddiWithdrawal) {
                              dotColor = 'bg-sky-500'
                              iconBg = 'bg-sky-100'
                              iconColor = 'text-sky-600'
                              label = t('finance.vaddiWithdrawalTimeline')
                              amountPrefix = ''
                            } else if (isAmountWithdrawal) {
                              dotColor = 'bg-red-500'
                              iconBg = 'bg-red-100'
                              iconColor = 'text-red-600'
                              label = item.isFullSettlement ? t('finance.fullSettlementTimeline') : t('finance.amountWithdrawalTimeline')
                              amountPrefix = '-'
                            }

                            return (
                              <div key={`${item.id}-${idx}`} className="relative flex items-start gap-3 pl-6">
                                {/* Dot on timeline */}
                                <div className={`absolute left-0 top-1.5 flex size-[22px] items-center justify-center rounded-full ${iconBg}`}>
                                  <div className={`size-2.5 rounded-full ${dotColor}`} />
                                </div>
                                {/* Content */}
                                <div className={`flex-1 rounded-lg border p-3 text-xs ${isAmountGiven ? 'border-emerald-100/60 bg-emerald-50/20' : isVaddiWithdrawal ? 'border-sky-100/60 bg-sky-50/20' : 'border-red-100/60 bg-red-50/20'}`}>
                                  <div className="flex items-center justify-between mb-1">
                                    <span className={`font-semibold ${iconColor}`}>{label}</span>
                                    <span className="text-muted-foreground">{fmtDate(item.date || item.entryDate)}</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[#3D2B1F] font-bold font-mono tabular-nums text-sm">
                                        {amountPrefix}{formatINR(item.amount || item.amountGiven)}
                                      </span>
                                      {isAmountGiven && item.roiPct && (
                                        <Badge variant="outline" className="text-[9px] px-1.5 py-0 bg-amber-50 text-amber-700 border-amber-200">
                                          {item.roiPct}%
                                        </Badge>
                                      )}
                                      {isAmountGiven && item.vaddiType && (
                                        <VaddiTypeBadge type={item.vaddiType} />
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {(item.paymentMode || isAmountGiven) && (
                                        <PaymentModeBadge mode={item.paymentMode} />
                                      )}
                                      {isAmountWithdrawal && item.isFullSettlement && (
                                        <Badge className="bg-red-100 text-red-700 border-0 text-[9px] px-1.5">
                                          <AlertCircle className="size-3 mr-0.5" /> Settled
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                  {(item.remarks || item.notes) && (
                                    <p className="mt-1 text-muted-foreground text-[11px]">{item.remarks || item.notes}</p>
                                  )}
                                  {isAmountGiven && item.referenceNumber && (
                                    <p className="mt-0.5 text-muted-foreground/60 text-[10px] font-mono">Ref: {item.referenceNumber}</p>
                                  )}
                                  {isAmountWithdrawal && item.remainingBalance !== undefined && (
                                    <p className="mt-0.5 text-muted-foreground/60 text-[10px]">{t('finance.remainingLabel')}: {formatINR(item.remainingBalance)}</p>
                                  )}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          )}
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 2 — ADD AMOUNT ENTRY
            ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="add" className="space-y-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* ── Left: Main Form ────────────────────────────────────────── */}
            <div className="w-full lg:w-[65%] space-y-5">
              {/* Amount Entry Details Card */}
              <Card className="rounded-xl border border-amber-100/50 shadow-sm">
                <CardHeader className="pb-3 border-b border-amber-100/40 bg-gradient-to-r from-amber-50/40 to-orange-50/20 rounded-t-xl">
                  <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-[#C4652A]" />
                    <CardTitle className="text-base text-[#3D2B1F]">{t('finance.amountEntry')}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Entry Date */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <CalendarDays className="size-3" /> {t('finance.entryDateLabel')} <span className="text-red-400">*</span>
                      </Label>
                      <Input
                        type="date"
                        value={formEntryDate}
                        onChange={(e) => setFormEntryDate(e.target.value)}
                        className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                      />
                    </div>

                    {/* Party Name */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <User className="size-3" /> {t('finance.partyNameLabel')} <span className="text-red-400">*</span>
                      </Label>
                      <Select value={formPartyId} onValueChange={handleFormPartyChange}>
                        <SelectTrigger className="w-full h-10 border-amber-200/60">
                          <SelectValue placeholder={t('finance.selectPartyLabel')} />
                        </SelectTrigger>
                        <SelectContent>
                          {financeParties.filter((p) => p.active).map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold">{p.name}</span>
                                <span className="text-muted-foreground text-xs">— {p.roiPct}% {p.vaddiType}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {selectedFormParty && (
                        <p className="text-[11px] text-muted-foreground mt-1">
                          {selectedFormParty.mobile} &middot; {selectedFormParty.address} &middot; {t('finance.reference')}: {selectedFormParty.referencePerson}
                        </p>
                      )}
                    </div>

                    {/* Amount Given — Large ₹ input */}
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <IndianRupee className="size-3" /> {t('finance.amountGivenLabel')} <span className="text-red-400">*</span>
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xl font-bold text-[#C4652A]">₹</span>
                        <Input
                          type="number"
                          value={formAmountGiven || ''}
                          onChange={(e) => setFormAmountGiven(Number(e.target.value) || '')}
                          className="h-14 pl-9 text-2xl font-bold font-mono tabular-nums border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                          placeholder="0"
                        />
                        {formAmountGiven > 0 && (
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                            = {formatINR(Number(formAmountGiven))}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Vaddi % */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <TrendingUp className="size-3" /> {t('finance.vaddiRateLabel')} <span className="text-[10px] text-muted-foreground/60">({t('finance.autoFilled')})</span>
                      </Label>
                      <div className="relative">
                        <Input
                          type="number"
                          step="0.25"
                          value={formRoiPct || ''}
                          onChange={(e) => setFormRoiPct(e.target.value)}
                          className="h-10 pr-8 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                          placeholder="0"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#8B4513]">%</span>
                      </div>
                      {formRoiPct && formAmountGiven > 0 && (
                        <p className="text-[11px] text-sky-600 font-medium">
                          {t('finance.monthlyVaddiLabel')}: {formatINR(Math.round(Number(formAmountGiven) * Number(formRoiPct) / 100))}
                        </p>
                      )}
                    </div>

                    {/* Vaddi Start Date */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <Timer className="size-3" /> {t('finance.vaddiStartLabel')}
                      </Label>
                      <Input
                        type="date"
                        value={formVaddiStartDate}
                        onChange={(e) => setFormVaddiStartDate(e.target.value)}
                        className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                      />
                    </div>

                    {/* Vaddi Type */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <Clock className="size-3" /> {t('finance.vaddiType')} <span className="text-[10px] text-muted-foreground/60">({t('finance.autoFilled')})</span>
                      </Label>
                      <Select value={formVaddiType} onValueChange={setFormVaddiType}>
                        <SelectTrigger className="w-full h-10 border-amber-200/60">
                          <SelectValue placeholder={t('finance.selectType')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Monthly">{t('finance.monthlyLabel')}</SelectItem>
                          <SelectItem value="Quarterly">{t('finance.quarterlyLabel')}</SelectItem>
                          <SelectItem value="Custom">{t('finance.customLabel')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Payment Mode */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <Wallet className="size-3" /> {t('finance.paymentTypeLabel')} <span className="text-red-400">*</span>
                      </Label>
                      <RadioGroup value={formPaymentMode} onValueChange={setFormPaymentMode} className="flex items-center gap-4 mt-1">
                        <div className="flex items-center gap-1.5">
                          <RadioGroupItem value="Cash" id="pm-cash" className="text-[#C4652A] border-amber-300" />
                          <Label htmlFor="pm-cash" className="text-xs font-medium flex items-center gap-1 cursor-pointer">
                            <Banknote className="size-3.5 text-emerald-600" /> {t('finance.cashLabel')}
                          </Label>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <RadioGroupItem value="Bank" id="pm-bank" className="text-[#C4652A] border-amber-300" />
                          <Label htmlFor="pm-bank" className="text-xs font-medium flex items-center gap-1 cursor-pointer">
                            <Building2 className="size-3.5 text-sky-600" /> {t('finance.bankLabel')}
                          </Label>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <RadioGroupItem value="UPI" id="pm-upi" className="text-[#C4652A] border-amber-300" />
                          <Label htmlFor="pm-upi" className="text-xs font-medium flex items-center gap-1 cursor-pointer">
                            <QrCode className="size-3.5 text-violet-600" /> UPI
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>

                    {/* Reference Number */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <Hash className="size-3" /> {t('common.referenceNumber')}
                      </Label>
                      <Input
                        value={formReferenceNumber}
                        onChange={(e) => setFormReferenceNumber(e.target.value)}
                        className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                        placeholder={t('common.referenceNumber')}
                      />
                      {formPaymentMode === 'Cash' && (
                        <p className="text-[10px] text-muted-foreground/60">{t('finance.optionalForCash')}</p>
                      )}
                    </div>

                    {/* Remarks */}
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <StickyNote className="size-3" /> {t('common.remarks')}
                      </Label>
                      <Textarea
                        value={formRemarks}
                        onChange={(e) => setFormRemarks(e.target.value)}
                        className="min-h-[80px] border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                        placeholder={t('finance.additionalNotes')}
                      />
                    </div>
                  </div>

                  {/* Save / Reset Buttons */}
                  <div className="mt-5 flex gap-3">
                    <Button
                      className="gap-1.5 bg-gradient-to-r from-[#C4652A] to-[#D4A03C] text-white shadow-md shadow-[#C4652A]/20 hover:scale-[1.02] transition-transform border-0 h-10 px-6"
                      onClick={handleAddEntry}
                      disabled={!formPartyId || !formAmountGiven}
                    >
                      <Save className="size-4" /> {t('common.save')}
                    </Button>
                    <Button variant="outline" className="border-amber-200/60 text-[#8B4513] hover:bg-amber-50 h-10" onClick={resetForm}>
                      {t('common.reset')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* ── Right: Live Preview & Quick Info ─────────────────────────── */}
            <div className="w-full lg:w-[35%] space-y-5">
              {/* Live Preview Card */}
              <Card className="rounded-xl border border-amber-100/50 shadow-sm bg-gradient-to-br from-amber-50/30 to-orange-50/10 sticky top-4">
                <CardHeader className="pb-3 border-b border-amber-100/40">
                  <div className="flex items-center gap-2">
                    <Eye className="size-4 text-[#C4652A]" />
                    <CardTitle className="text-sm text-[#3D2B1F]">{t('finance.livePreview')}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-3">
                  {formPartyId ? (
                    <>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-[#C4652A] to-[#D4A03C] text-white text-sm font-bold">
                          {(selectedFormParty?.name || '?').charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#3D2B1F]">{selectedFormParty?.name}</p>
                          <p className="text-[10px] text-muted-foreground">{selectedFormParty?.mobile} &middot; {selectedFormParty?.address}</p>
                        </div>
                      </div>
                      <Separator className="bg-amber-100/50" />
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{t('finance.dateLabel')}</span>
                          <span className="font-medium">{fmtDate(formEntryDate)}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{t('finance.amountLabel')}</span>
                          <span className="font-bold font-mono tabular-nums text-[#3D2B1F] text-base">
                            {formAmountGiven > 0 ? formatINR(Number(formAmountGiven)) : '₹0'}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{t('finance.vaddiLabel')}</span>
                          <span className="font-semibold text-amber-700">{formRoiPct || '0'}% {formVaddiType ? `(${formVaddiType})` : ''}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{t('finance.monthlyLabel')}</span>
                          <span className="font-semibold font-mono tabular-nums text-sky-700">
                            {formAmountGiven > 0 && formRoiPct > 0
                              ? formatINR(Math.round(Number(formAmountGiven) * Number(formRoiPct) / 100))
                              : '₹0'}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{t('finance.startLabel')}</span>
                          <span className="font-medium">{fmtDate(formVaddiStartDate || formEntryDate)}</span>
                        </div>
                        <div className="flex justify-between text-xs items-center">
                          <span className="text-muted-foreground">{t('finance.modeLabel')}</span>
                          <PaymentModeBadge mode={formPaymentMode} />
                        </div>
                        {formReferenceNumber && (
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">{t('finance.refLabel')}</span>
                            <span className="font-mono text-[11px]">{formReferenceNumber}</span>
                          </div>
                        )}
                      </div>
                      {formAmountGiven > 0 && formRoiPct > 0 && (
                        <>
                          <Separator className="bg-amber-100/50" />
                          <div className="rounded-lg bg-gradient-to-r from-[#3D2B1F]/5 to-[#8B4513]/5 p-3 border border-[#3D2B1F]/10">
                            <p className="text-[10px] font-semibold text-[#3D2B1F]/70 mb-1">{t('finance.vaddiEstimate')}</p>
                            <div className="grid grid-cols-2 gap-2 text-[11px]">
                              <div>
                                <span className="text-muted-foreground">{t('finance.monthlyLabel')}:</span>
                                <span className="font-bold font-mono ml-1">{formatINR(Math.round(Number(formAmountGiven) * Number(formRoiPct) / 100))}</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">{t('finance.quarterlyLabel')}:</span>
                                <span className="font-bold font-mono ml-1">{formatINR(Math.round(Number(formAmountGiven) * Number(formRoiPct) / 100 * 3))}</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">{t('finance.halfYearly')}:</span>
                                <span className="font-bold font-mono ml-1">{formatINR(Math.round(Number(formAmountGiven) * Number(formRoiPct) / 100 * 6))}</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">{t('finance.annual')}:</span>
                                <span className="font-bold font-mono ml-1">{formatINR(Math.round(Number(formAmountGiven) * Number(formRoiPct) / 100 * 12))}</span>
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-6 text-muted-foreground">
                      <Landmark className="size-10 text-muted-foreground/20 mb-2" />
                      <p className="text-xs text-center">{t('finance.selectPartyPreview')}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Existing entries for this party */}
              {formPartyId && (
                <Card className="rounded-xl border border-amber-100/50 shadow-sm">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <FileText className="size-4 text-[#8B4513]" />
                      <CardTitle className="text-xs text-[#3D2B1F]">
                        {t('finance.existingEntries')}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-2">
                    {(() => {
                      const partyEntries = entryList.filter((e) => e.partyId === formPartyId)
                      if (partyEntries.length === 0) {
                        return <p className="text-xs text-muted-foreground text-center py-2">{t('finance.noEntries')}</p>
                      }
                      const totalForParty = partyEntries.reduce((s, e) => s + e.amountGiven, 0)
                      return (
                        <div className="space-y-2">
                          {partyEntries.map((e) => (
                            <div key={e.id} className="flex items-center justify-between rounded-lg border border-amber-100/40 bg-amber-50/20 p-2 text-xs">
                              <div className="flex flex-col">
                                <span className="font-medium text-[#3D2B1F]">{fmtDate(e.entryDate)}</span>
                                <span className="text-[10px] text-muted-foreground">{e.vaddiType} &middot; {e.roiPct}%</span>
                              </div>
                              <span className="font-bold font-mono tabular-nums text-[#3D2B1F]">{formatINR(e.amountGiven)}</span>
                            </div>
                          ))}
                          <Separator className="bg-amber-100/40" />
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-[#8B4513]">{t('finance.totalLabel')}</span>
                            <span className="font-mono tabular-nums text-[#3D2B1F]">{formatINR(totalForParty)}</span>
                          </div>
                        </div>
                      )
                    })()}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
