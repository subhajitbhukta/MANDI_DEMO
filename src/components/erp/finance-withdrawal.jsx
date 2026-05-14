import React, { useState, useMemo, useCallback } from 'react'
import {
  ArrowDownCircle, Plus, Save, Search, X, IndianRupee,
  CalendarDays, User, Wallet, Banknote, CreditCard, Smartphone,
  AlertTriangle, CheckCircle2, CircleDot, FileText, Filter,
  TrendingDown, Scale, Clock, Eye, Landmark, BadgeDollarSign,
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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

import { financeParties, financeAmountEntries, financeAmountWithdrawals } from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'
import { useTranslation } from '@/lib/i18n/use-translation'

// ── Helpers ────────────────────────────────────────────────────────────────

const formatINR = (n) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })

const todayStr = () => new Date().toISOString().split('T')[0]

const paymentModeIcons = {
  Cash: Banknote,
  Bank: Landmark,
  UPI: Smartphone,
}

const paymentModeColors = {
  Cash:  { bg: 'bg-emerald-50',   text: 'text-emerald-800',  border: 'border-emerald-200' },
  Bank:  { bg: 'bg-sky-50',       text: 'text-sky-800',      border: 'border-sky-200' },
  UPI:   { bg: 'bg-violet-50',    text: 'text-violet-800',   border: 'border-violet-200' },
}

const settlementColors = {
  partial: { bg: 'bg-amber-50',   text: 'text-amber-800',  border: 'border-amber-200', dot: 'bg-amber-500' },
  full:    { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200', dot: 'bg-emerald-500' },
}

// ── Balance Computation ────────────────────────────────────────────────────

function computePartyBalances() {
  const map = {}
  // Seed all active parties
  financeParties.forEach((p) => {
    if (p.active) map[p.id] = { party: p, totalGiven: 0, totalWithdrawn: 0, balance: 0 }
  })
  // Sum amount entries (deposits given)
  financeAmountEntries.forEach((e) => {
    if (map[e.partyId]) map[e.partyId].totalGiven += e.amountGiven
  })
  // Sum amount withdrawals
  financeAmountWithdrawals.forEach((w) => {
    if (map[w.partyId]) map[w.partyId].totalWithdrawn += w.withdrawalAmount
  })
  // Compute balance
  Object.values(map).forEach((v) => {
    v.balance = v.totalGiven - v.totalWithdrawn
  })
  return map
}

// ── Main Component ─────────────────────────────────────────────────────────

export default function FinanceWithdrawal() {
  const { currentUser } = useAppStore()
  const t = useTranslation()

  // Local copy of withdrawals (mutable for add/delete)
  const [withdrawalList, setWithdrawalList] = useState(() => [...financeAmountWithdrawals])

  const [tab, setTab] = useState('list')

  // Filter state
  const [filterParty, setFilterParty] = useState('all')
  const [filterDateFrom, setFilterDateFrom] = useState('')
  const [filterDateTo, setFilterDateTo] = useState('')
  const [filterSettlementType, setFilterSettlementType] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Form state
  const [formDate, setFormDate] = useState(todayStr())
  const [formPartyId, setFormPartyId] = useState('')
  const [formAmount, setFormAmount] = useState('')
  const [formPaymentMode, setFormPaymentMode] = useState('')
  const [formSettlementType, setFormSettlementType] = useState('partial')
  const [formNotes, setFormNotes] = useState('')

  // Toast-like notification
  const [saveSuccess, setSaveSuccess] = useState(false)

  // ── Computed ─────────────────────────────────────────────────────────────

  const partyBalances = useMemo(() => computePartyBalances(), [])

  const selectedPartyBalance = useMemo(() => {
    if (!formPartyId) return null
    return partyBalances[formPartyId] || null
  }, [formPartyId, partyBalances])

  const currentBalance = selectedPartyBalance?.balance ?? 0

  const withdrawalAmount = Number(formAmount) || 0
  const remainingBalance = currentBalance - withdrawalAmount
  const exceedsBalance = withdrawalAmount > currentBalance && formSettlementType === 'partial'

  // Auto-fill for full settlement
  const effectiveAmount = formSettlementType === 'full' ? currentBalance : withdrawalAmount

  // Active parties for dropdown
  const activeParties = useMemo(
    () => financeParties.filter((p) => p.active),
    []
  )

  // ── Filtered Withdrawals ─────────────────────────────────────────────────

  const filteredWithdrawals = useMemo(() => {
    let result = [...withdrawalList]
    if (filterParty !== 'all') result = result.filter((w) => w.partyId === filterParty)
    if (filterSettlementType !== 'all') {
      if (filterSettlementType === 'full') result = result.filter((w) => w.isFullSettlement)
      else result = result.filter((w) => !w.isFullSettlement)
    }
    if (filterDateFrom) result = result.filter((w) => w.withdrawalDate >= filterDateFrom)
    if (filterDateTo) result = result.filter((w) => w.withdrawalDate <= filterDateTo)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (w) =>
          w.partyName.toLowerCase().includes(q) ||
          w.paymentMode.toLowerCase().includes(q) ||
          (w.notes && w.notes.toLowerCase().includes(q)) ||
          w.id.toLowerCase().includes(q)
      )
    }
    result.sort((a, b) => b.withdrawalDate.localeCompare(a.withdrawalDate) || b.id.localeCompare(a.id))
    return result
  }, [withdrawalList, filterParty, filterSettlementType, filterDateFrom, filterDateTo, searchQuery])

  // ── Summary Cards ────────────────────────────────────────────────────────

  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  const summaryStats = useMemo(() => {
    const totalWithdrawnThisMonth = withdrawalList
      .filter((w) => {
        const d = new Date(w.withdrawalDate)
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear
      })
      .reduce((s, w) => s + w.withdrawalAmount, 0)

    const totalActiveBalances = Object.values(partyBalances).reduce((s, v) => s + v.balance, 0)

    const pendingSettlements = Object.values(partyBalances).filter((v) => v.balance > 0).length

    return { totalWithdrawnThisMonth, totalActiveBalances, pendingSettlements }
  }, [withdrawalList, partyBalances, currentMonth, currentYear])

  // ── Handlers ─────────────────────────────────────────────────────────────

  const resetForm = useCallback(() => {
    setFormDate(todayStr())
    setFormPartyId('')
    setFormAmount('')
    setFormPaymentMode('')
    setFormSettlementType('partial')
    setFormNotes('')
    setSaveSuccess(false)
  }, [])

  const handleSave = useCallback(() => {
    if (!formPartyId || !formPaymentMode) return
    const amount = formSettlementType === 'full' ? currentBalance : withdrawalAmount
    if (amount <= 0) return
    if (formSettlementType === 'partial' && amount > currentBalance) return

    const party = financeParties.find((p) => p.id === formPartyId)
    const newId = `FAW${String(withdrawalList.length + 1).padStart(3, '0')}`
    const newRemaining = currentBalance - amount

    const newWithdrawal = {
      id: newId,
      withdrawalDate: formDate,
      partyId: formPartyId,
      partyName: party?.name || '',
      withdrawalAmount: amount,
      remainingBalance: newRemaining,
      paymentMode: formPaymentMode,
      notes: formNotes,
      isFullSettlement: formSettlementType === 'full',
    }

    setWithdrawalList((prev) => [...prev, newWithdrawal])
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 3000)
    resetForm()
  }, [formDate, formPartyId, formPaymentMode, formSettlementType, formNotes, withdrawalAmount, currentBalance, withdrawalList.length, resetForm])

  const handleDelete = useCallback((id) => {
    setWithdrawalList((prev) => prev.filter((w) => w.id !== id))
  }, [])

  const handleSettlementTypeChange = useCallback((type) => {
    setFormSettlementType(type)
    if (type === 'full') {
      setFormAmount(String(currentBalance))
    } else {
      setFormAmount('')
    }
  }, [currentBalance])

  // ── Date formatter ───────────────────────────────────────────────────────

  const fmtDate = (d) =>
    new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })

  // ────────────────────────────────────────────────────────────────────────
  // RENDER
  // ────────────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#C4652A] to-[#D4A03C] shadow-lg shadow-[#C4652A]/20">
            <ArrowDownCircle className="size-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {t('finance.withdrawal')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t('app.companyName')} — {t('finance.godiAmountWithdrawal')}
            </p>
          </div>
        </div>
        <Badge variant="outline" className="w-fit gap-1.5 text-xs border-amber-200 text-amber-800 bg-amber-50/50 px-3 py-1.5">
          <span className="size-2 rounded-full bg-[#C4652A] animate-pulse" />
          {withdrawalList.length} {t('finance.withdrawalList')} &middot; {formatINR(summaryStats.totalWithdrawnThisMonth)}
        </Badge>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────── */}
      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList className="bg-amber-50/60 border border-amber-100/60 p-1">
          <TabsTrigger value="list" className="gap-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#3D2B1F] data-[state=active]:to-[#8B4513] data-[state=active]:text-white data-[state=active]:shadow-md rounded-md px-4">
            <FileText className="size-4" />
            {t('finance.withdrawalList')}
          </TabsTrigger>
          <TabsTrigger value="new" className="gap-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#3D2B1F] data-[state=active]:to-[#8B4513] data-[state=active]:text-white data-[state=active]:shadow-md rounded-md px-4">
            <Plus className="size-4" />
            {t('finance.newWithdrawal')}
          </TabsTrigger>
        </TabsList>

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 1 — WITHDRAWAL LIST
            ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="list" className="space-y-4">
          {/* Filters Card */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm">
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
                <div className="w-full sm:w-[180px] space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('finance.partyName')}</Label>
                  <Select value={filterParty} onValueChange={setFilterParty}>
                    <SelectTrigger className="h-9 border-amber-200/60">
                      <SelectValue placeholder={t('common.all')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('common.allParties')}</SelectItem>
                      {financeParties.map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-full sm:w-[160px] space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('finance.settlementType')}</Label>
                  <Select value={filterSettlementType} onValueChange={setFilterSettlementType}>
                    <SelectTrigger className="h-9 border-amber-200/60">
                      <SelectValue placeholder={t('common.all')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('common.all')}</SelectItem>
                      <SelectItem value="partial">{t('common.partial')}</SelectItem>
                      <SelectItem value="full">{t('common.full')}</SelectItem>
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
                    setFilterSettlementType('all')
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

          {/* Withdrawal Table */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                    <TableHead className="text-white font-semibold text-xs">{t('finance.withdrawalDate')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('finance.partyName')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('finance.withdrawalAmount')} (₹)</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('finance.remainingBalance')} (₹)</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center">{t('common.paymentMode')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center">{t('finance.vaddiType')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs hidden lg:table-cell">{t('common.notes')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center w-16">{t('common.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredWithdrawals.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                        <div className="flex flex-col items-center gap-2">
                          <ArrowDownCircle className="size-8 text-muted-foreground/30" />
                          <p className="text-sm">{t('finance.noEntriesFound')}</p>
                          <p className="text-xs text-muted-foreground/60">{t('finance.changeFiltersOrAddEntry')}</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredWithdrawals.map((w, idx) => {
                      const pmStyle = paymentModeColors[w.paymentMode] || paymentModeColors.Bank
                      const PmIcon = paymentModeIcons[w.paymentMode] || Banknote
                      const setType = w.isFullSettlement ? 'full' : 'partial'
                      const sStyle = settlementColors[setType]

                      return (
                        <TableRow
                          key={w.id}
                          className={`group transition-colors ${
                            w.isFullSettlement
                              ? 'bg-emerald-50/30 hover:bg-emerald-50/50'
                              : idx % 2 === 0
                                ? 'bg-white hover:bg-amber-50/40'
                                : 'bg-amber-50/20 hover:bg-amber-50/40'
                          }`}
                        >
                          <TableCell className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                            {fmtDate(w.withdrawalDate)}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="text-xs font-semibold text-[#3D2B1F]">{w.partyName}</span>
                              <span className="text-[10px] text-muted-foreground font-mono">{w.partyId}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-sm font-bold font-mono tabular-nums text-[#C4652A]">
                              {formatINR(w.withdrawalAmount)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className={`text-sm font-bold font-mono tabular-nums ${w.remainingBalance === 0 ? 'text-emerald-600' : 'text-[#3D2B1F]'}`}>
                              {formatINR(w.remainingBalance)}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className={`text-[10px] font-medium px-2 py-0.5 gap-1 ${pmStyle.bg} ${pmStyle.text} ${pmStyle.border}`}>
                              <PmIcon className="size-3" />
                              {w.paymentMode}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className={`text-[10px] font-medium px-2 py-0.5 gap-1 ${sStyle.bg} ${sStyle.text} ${sStyle.border}`}>
                              <span className={`size-1.5 rounded-full ${sStyle.dot}`} />
                              {w.isFullSettlement ? t('common.full') : t('common.partial')}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate hidden lg:table-cell">
                            {w.notes || '—'}
                          </TableCell>
                          <TableCell className="text-center">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 hover:text-red-600"
                              onClick={() => handleDelete(w.id)}
                            >
                              <X className="size-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>

          {/* ── Summary Stat Cards ──────────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Card className="rounded-xl border border-amber-100/60 shadow-sm bg-gradient-to-br from-red-50/50 to-orange-50/30 hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-100 to-orange-200/60">
                  <TrendingDown className="size-5 text-red-700" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">{t('finance.thisMonthWithdrawn')}</p>
                  <p className="text-xl font-bold font-mono tabular-nums text-red-800">{formatINR(summaryStats.totalWithdrawnThisMonth)}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-xl border border-amber-100/60 shadow-sm bg-gradient-to-br from-amber-50/60 to-yellow-50/30 hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-yellow-200/60">
                  <BadgeDollarSign className="size-5 text-amber-700" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">{t('finance.activeBalances')}</p>
                  <p className="text-xl font-bold font-mono tabular-nums text-amber-800">{formatINR(summaryStats.totalActiveBalances)}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-xl border border-amber-100/60 shadow-sm bg-gradient-to-br from-sky-50/40 to-blue-50/20 hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-100 to-blue-200/60">
                  <Clock className="size-5 text-sky-700" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">{t('finance.pendingSettlements')}</p>
                  <p className="text-xl font-bold font-mono tabular-nums text-sky-800">{summaryStats.pendingSettlements}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 2 — NEW WITHDRAWAL FORM
            ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="new" className="space-y-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* ── Left: Main Form (65%) ────────────────────────────────── */}
            <div className="w-full lg:w-[65%] space-y-5">
              {/* Withdrawal Details Card */}
              <Card className="rounded-xl border border-amber-100/50 shadow-sm">
                <CardHeader className="pb-3 border-b border-amber-100/40 bg-gradient-to-r from-amber-50/40 to-orange-50/20 rounded-t-xl">
                  <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-[#C4652A]" />
                    <CardTitle className="text-base text-[#3D2B1F]">{t('finance.withdrawalDetails')}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Withdrawal Date */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <CalendarDays className="size-3" /> {t('finance.withdrawalDate')} <span className="text-red-400">*</span>
                      </Label>
                      <Input
                        type="date"
                        value={formDate}
                        onChange={(e) => setFormDate(e.target.value)}
                        className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                      />
                    </div>

                    {/* Party Name */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <User className="size-3" /> {t('finance.partyName')} <span className="text-red-400">*</span>
                      </Label>
                      <Select value={formPartyId} onValueChange={setFormPartyId}>
                        <SelectTrigger className="w-full h-10 border-amber-200/60">
                          <SelectValue placeholder={t('common.selectParty')} />
                        </SelectTrigger>
                        <SelectContent>
                          {activeParties.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              <span className="font-semibold">{p.name}</span>
                              <span className="text-muted-foreground ml-2 text-xs">
                                — {p.vaddiType} · {p.roiPct}%
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Current Balance (auto-shown) */}
                    {formPartyId && selectedPartyBalance && (
                      <div className="sm:col-span-2">
                        <div className="rounded-lg border border-amber-200/60 bg-gradient-to-r from-amber-50/60 to-orange-50/30 p-3 flex items-center gap-3">
                          <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#3D2B1F] to-[#8B4513]">
                            <Wallet className="size-4 text-white" />
                          </div>
                          <div>
                            <p className="text-[11px] font-medium text-muted-foreground">{t('finance.currentBalance')}</p>
                            <p className="text-xl font-bold font-mono tabular-nums text-[#3D2B1F]">
                              {formatINR(currentBalance)}
                            </p>
                          </div>
                          <Separator orientation="vertical" className="mx-2 h-8 bg-amber-200/40" />
                          <div className="text-[11px] text-muted-foreground space-y-0.5">
                            <p>{t('finance.amountGiven')}: <span className="font-semibold text-emerald-700">{formatINR(selectedPartyBalance.totalGiven)}</span></p>
                            <p>{t('finance.withdrawn')}: <span className="font-semibold text-red-700">{formatINR(selectedPartyBalance.totalWithdrawn)}</span></p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Withdrawal Amount */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <IndianRupee className="size-3" /> {t('finance.withdrawalAmount')} <span className="text-red-400">*</span>
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-bold text-[#C4652A]">₹</span>
                        <Input
                          type="number"
                          value={formSettlementType === 'full' ? (currentBalance || '') : (formAmount || '')}
                          onChange={(e) => {
                            if (formSettlementType !== 'full') setFormAmount(e.target.value)
                          }}
                          className={`h-14 pl-8 text-2xl font-bold font-mono tabular-nums focus-visible:ring-[#C4652A]/30 ${
                            formSettlementType === 'full'
                              ? 'bg-amber-50/50 border-amber-300/60 text-amber-800 cursor-not-allowed'
                              : exceedsBalance
                                ? 'border-red-400 bg-red-50/30 text-red-800 focus-visible:ring-red-300/50'
                                : 'border-amber-200/60'
                          }`}
                          placeholder="0"
                          readOnly={formSettlementType === 'full'}
                        />
                      </div>
                      {/* Exceeds balance warning */}
                      {exceedsBalance && (
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <AlertTriangle className="size-3.5 text-red-500 shrink-0" />
                          <span className="text-xs font-semibold text-red-600">
                            {t('finance.amountExceedsBalance')}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Payment Mode */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">{t('common.paymentMode')} <span className="text-red-400">*</span></Label>
                      <Select value={formPaymentMode} onValueChange={setFormPaymentMode}>
                        <SelectTrigger className="w-full h-10 border-amber-200/60">
                          <SelectValue placeholder={t('finance.selectMode')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Cash">
                            <span className="flex items-center gap-2">
                              <Banknote className="size-4 text-emerald-600" /> {t('common.cash')}
                            </span>
                          </SelectItem>
                          <SelectItem value="Bank">
                            <span className="flex items-center gap-2">
                              <Landmark className="size-4 text-sky-600" /> {t('common.bank')}
                            </span>
                          </SelectItem>
                          <SelectItem value="UPI">
                            <span className="flex items-center gap-2">
                              <Smartphone className="size-4 text-violet-600" /> {t('common.upi')}
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Settlement Type Toggle */}
                    <div className="sm:col-span-2 space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">{t('finance.settlementType')}</Label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSettlementTypeChange('partial')}
                          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border-2 text-sm font-semibold transition-all ${
                            formSettlementType === 'partial'
                              ? 'border-[#C4652A] bg-[#C4652A]/10 text-[#C4652A] shadow-sm'
                              : 'border-amber-200/60 bg-white text-muted-foreground hover:border-amber-300'
                          }`}
                        >
                          <CircleDot className="size-4" />
                          {t('common.partial')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSettlementTypeChange('full')}
                          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border-2 text-sm font-semibold transition-all ${
                            formSettlementType === 'full'
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-700 shadow-sm'
                              : 'border-amber-200/60 bg-white text-muted-foreground hover:border-amber-300'
                          }`}
                        >
                          <CheckCircle2 className="size-4" />
                          {t('finance.settlementFull')}
                        </button>
                      </div>
                    </div>

                    {/* Full Settlement Warning */}
                    {formSettlementType === 'full' && formPartyId && (
                      <div className="sm:col-span-2">
                        <Alert className="border-emerald-200 bg-emerald-50/50 text-emerald-800">
                          <CheckCircle2 className="size-4 text-emerald-600" />
                          <AlertTitle className="text-sm font-semibold">{t('finance.settlementFull')}</AlertTitle>
                          <AlertDescription className="text-xs">
                            {t('finance.fullSettlementInfo')}
                          </AlertDescription>
                        </Alert>
                      </div>
                    )}

                    {/* Remaining Balance (live) */}
                    {formPartyId && (
                      <div className="sm:col-span-2">
                        <div className={`rounded-lg border p-3 flex items-center gap-3 ${
                          remainingBalance < 0
                            ? 'border-red-300 bg-red-50/50'
                            : remainingBalance === 0
                              ? 'border-emerald-300 bg-emerald-50/50'
                              : 'border-amber-200/60 bg-gradient-to-r from-amber-50/40 to-orange-50/20'
                        }`}>
                          <div className={`flex size-9 items-center justify-center rounded-lg ${
                            remainingBalance < 0
                              ? 'bg-red-100'
                              : remainingBalance === 0
                                ? 'bg-emerald-100'
                                : 'bg-gradient-to-br from-[#D4A03C]/20 to-[#C4652A]/10'
                          }`}>
                            <Scale className={`size-4 ${
                              remainingBalance < 0 ? 'text-red-600' : remainingBalance === 0 ? 'text-emerald-600' : 'text-[#8B4513]'
                            }`} />
                          </div>
                          <div>
                            <p className="text-[11px] font-medium text-muted-foreground">{t('finance.remainingBalanceAfter')}</p>
                            <p className={`text-xl font-bold font-mono tabular-nums ${
                              remainingBalance < 0
                                ? 'text-red-700'
                                : remainingBalance === 0
                                  ? 'text-emerald-700'
                                  : 'text-[#3D2B1F]'
                            }`}>
                              {formatINR(remainingBalance)}
                            </p>
                          </div>
                          {remainingBalance === 0 && formSettlementType === 'partial' && (
                            <Badge className="ml-auto bg-emerald-100 text-emerald-700 border-emerald-200 text-[10px]">
                              <CheckCircle2 className="size-3 mr-1" /> {t('finance.settlementFull')}
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Notes / Reason */}
                    <div className="sm:col-span-2 space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">{t('common.notes')}</Label>
                      <Textarea
                        value={formNotes}
                        onChange={(e) => setFormNotes(e.target.value)}
                        className="border-amber-200/60 focus-visible:ring-[#C4652A]/30 min-h-[80px]"
                        placeholder={t('common.notes')}
                      />
                    </div>
                  </div>

                  {/* Save / Cancel Buttons */}
                  <div className="mt-6 flex items-center gap-3">
                    <Button
                      className="gap-1.5 bg-gradient-to-r from-[#8B4513] to-[#C4652A] text-white shadow-md shadow-[#C4652A]/20 hover:scale-[1.02] transition-transform border-0 h-10 px-6"
                      onClick={handleSave}
                      disabled={
                        !formPartyId ||
                        !formPaymentMode ||
                        (formSettlementType === 'partial' && (!formAmount || Number(formAmount) <= 0)) ||
                        (formSettlementType === 'partial' && exceedsBalance) ||
                        (formSettlementType === 'full' && currentBalance <= 0)
                      }
                    >
                      <Save className="size-4" /> {t('common.save')}
                    </Button>
                    <Button
                      variant="outline"
                      className="border-amber-200/60 text-[#8B4513] hover:bg-amber-50 h-10"
                      onClick={resetForm}
                    >
                      <X className="size-4 mr-1" /> {t('common.cancel')}
                    </Button>
                  </div>

                  {/* Save Success Toast */}
                  {saveSuccess && (
                    <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-emerald-800 animate-in fade-in slide-in-from-bottom-2">
                      <CheckCircle2 className="size-5 text-emerald-600" />
                      <div>
                        <p className="text-sm font-semibold">{t('finance.savedSuccessfully')}</p>
                        <p className="text-xs text-emerald-700">{t('finance.withdrawalEntryAdded')}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* ── Right: Party Info Sidebar (35%) ───────────────────────── */}
            <div className="w-full lg:w-[35%] space-y-4">
              {/* Party Quick Info */}
              {formPartyId && selectedPartyBalance ? (
                <>
                  <Card className="rounded-xl border border-amber-100/50 shadow-sm">
                    <CardHeader className="pb-3 border-b border-amber-100/40 bg-gradient-to-r from-amber-50/40 to-orange-50/20 rounded-t-xl">
                      <div className="flex items-center gap-2">
                        <div className="size-2 rounded-full bg-[#D4A03C]" />
                        <CardTitle className="text-sm text-[#3D2B1F]">{t('finance.partyInfo')}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-3">
                      {(() => {
                        const party = financeParties.find((p) => p.id === formPartyId)
                        if (!party) return null
                        return (
                          <>
                            <div className="flex items-center gap-3">
                              <div className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-[#C4652A] to-[#D4A03C] text-white font-bold text-sm">
                                {party.name.charAt(0)}
                              </div>
                              <div>
                                <p className="text-sm font-bold text-[#3D2B1F]">{party.name}</p>
                                <p className="text-[11px] text-muted-foreground">{party.mobile} · {party.address}</p>
                              </div>
                            </div>
                            <Separator className="bg-amber-100/60" />
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">ROI</p>
                                <p className="text-sm font-bold text-[#C4652A]">{party.roiPct}%</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{t('finance.vaddiType')}</p>
                                <p className="text-sm font-bold text-[#3D2B1F]">{party.vaddiType}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{t('finance.refLabel')}</p>
                                <p className="text-xs font-medium text-foreground">{party.referencePerson}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{t('finance.startLabel')}</p>
                                <p className="text-xs font-medium text-foreground">{fmtDate(party.startDate)}</p>
                              </div>
                            </div>
                            <Separator className="bg-amber-100/60" />
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-muted-foreground">{t('finance.totalGivenLabel')}</span>
                                <span className="text-sm font-bold font-mono tabular-nums text-emerald-700">{formatINR(selectedPartyBalance.totalGiven)}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-muted-foreground">{t('finance.totalWithdrawnLabel')}</span>
                                <span className="text-sm font-bold font-mono tabular-nums text-red-700">{formatINR(selectedPartyBalance.totalWithdrawn)}</span>
                              </div>
                              <Separator className="bg-amber-100/60" />
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-[#3D2B1F]">{t('finance.currentBalanceLabel')}</span>
                                <span className="text-lg font-bold font-mono tabular-nums text-[#C4652A]">{formatINR(currentBalance)}</span>
                              </div>
                            </div>
                            {party.remarks && (
                              <div className="rounded-lg bg-amber-50/60 border border-amber-100/50 p-2.5">
                                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1">{t('finance.remarksLabel')}</p>
                                <p className="text-xs text-foreground">{party.remarks}</p>
                              </div>
                            )}
                          </>
                        )
                      })()}
                    </CardContent>
                  </Card>

                  {/* Quick Amount Buttons */}
                  {formSettlementType === 'partial' && currentBalance > 0 && (
                    <Card className="rounded-xl border border-amber-100/50 shadow-sm">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xs text-[#8B4513]">{t('finance.quickAmounts')}</CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="flex flex-wrap gap-2">
                          {[0.25, 0.5, 0.75, 1].map((pct) => {
                            const amt = Math.round(currentBalance * pct)
                            const label = pct === 1 ? '100%' : `${Math.round(pct * 100)}%`
                            return (
                              <button
                                key={pct}
                                type="button"
                                onClick={() => setFormAmount(String(amt))}
                                className="rounded-lg border border-amber-200/60 bg-amber-50/40 px-3 py-1.5 text-xs font-semibold text-[#8B4513] hover:bg-[#C4652A]/10 hover:border-[#C4652A]/30 transition-colors"
                              >
                                {label} ({formatINR(amt)})
                              </button>
                            )
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </>
              ) : (
                <Card className="rounded-xl border border-amber-100/50 shadow-sm">
                  <CardContent className="p-8 flex flex-col items-center justify-center text-center">
                    <div className="flex size-16 items-center justify-center rounded-full bg-amber-50/60 mb-3">
                      <Eye className="size-7 text-amber-400/60" />
                    </div>
                    <p className="text-sm font-semibold text-muted-foreground">{t('finance.selectAParty')}</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">
                      {t('finance.selectPartyForBalance')}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* All Active Balances Quick View */}
              <Card className="rounded-xl border border-amber-100/50 shadow-sm">
                <CardHeader className="pb-2 border-b border-amber-100/40">
                  <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-[#8B4513]" />
                    <CardTitle className="text-xs text-[#3D2B1F]">{t('finance.allActiveBalances')}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-3 p-3">
                  <div className="max-h-64 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                    {Object.values(partyBalances)
                      .sort((a, b) => b.balance - a.balance)
                      .map((v) => (
                        <button
                          key={v.party.id}
                          type="button"
                          onClick={() => {
                            setFormPartyId(v.party.id)
                            if (formSettlementType === 'full') {
                              setFormAmount(String(v.balance))
                            }
                          }}
                          className={`w-full flex items-center justify-between rounded-lg border px-3 py-2 text-left transition-all hover:shadow-sm ${
                            formPartyId === v.party.id
                              ? 'border-[#C4652A]/40 bg-[#C4652A]/5'
                              : 'border-amber-100/50 bg-white hover:bg-amber-50/30'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#C4652A]/20 to-[#D4A03C]/10 text-[10px] font-bold text-[#8B4513]">
                              {v.party.name.charAt(0)}
                            </div>
                            <span className="text-xs font-semibold text-[#3D2B1F] truncate">{v.party.name}</span>
                          </div>
                          <span className={`text-xs font-bold font-mono tabular-nums shrink-0 ${
                            v.balance === 0 ? 'text-emerald-600' : 'text-[#C4652A]'
                          }`}>
                            {formatINR(v.balance)}
                          </span>
                        </button>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
