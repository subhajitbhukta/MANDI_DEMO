
import React, { useState, useMemo, useCallback } from 'react'
import {
  Calculator, IndianRupee, TrendingUp, Wallet, ArrowDownToLine,
  ChevronDown, ChevronUp, Printer, Sliders, CheckCircle2,
  Clock, AlertCircle, Banknote, CreditCard, Smartphone,
  Save, X, Plus, Minus, FileText, BadgeDollarSign, CalendarDays,
  Eye, EyeOff, Info, CircleDollarSign,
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
import { Separator } from '@/components/ui/separator'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  Collapsible, CollapsibleContent, CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

import {
  financeParties, financeAmountEntries, financeVaddiWithdrawals,
  financeAmountWithdrawals,
} from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'
import { useTranslation } from '@/lib/i18n/use-translation'

// ── Helpers ────────────────────────────────────────────────────────────────

const formatINR = (n) =>
  '₹' + Math.round(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })

const todayStr = () => new Date().toISOString().split('T')[0]

const getMonthName = (year, month) => {
  const d = new Date(year, month, 1)
  return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
}

const getMonthList = (startDateStr, endDateStr) => {
  const start = new Date(startDateStr)
  const end = new Date(endDateStr)
  const months = []
  let y = start.getFullYear()
  let m = start.getMonth()
  while (y < end.getFullYear() || (y === end.getFullYear() && m <= end.getMonth())) {
    months.push({ year: y, month: m, key: `${y}-${String(m + 1).padStart(2, '0')}` })
    m++
    if (m > 11) { m = 0; y++ }
  }
  return months
}

// ── Vaddi Computation ──────────────────────────────────────────────────────

const computePartyVaddi = (partyId) => {
  const entries = financeAmountEntries.filter((e) => e.partyId === partyId)
  const principalWithdrawals = financeAmountWithdrawals.filter((w) => w.partyId === partyId)
  const vaddiWithdrawals = financeVaddiWithdrawals.filter((w) => w.partyId === partyId)

  // Total balance = sum(entries) - sum(principal withdrawals)
  const totalGiven = entries.reduce((s, e) => s + e.amountGiven, 0)
  const totalWithdrawn = principalWithdrawals.reduce((s, w) => s + w.withdrawalAmount, 0)
  const currentBalance = totalGiven - totalWithdrawn

  // Total vaddi taken
  const vaddiTaken = vaddiWithdrawals.reduce((s, w) => s + w.vaddiAmount, 0)

  // Compute month-by-month accruals for each entry
  const today = new Date()
  const todayStrVal = today.toISOString().split('T')[0]
  const allAccruals = [] // { monthKey, year, month, vaddiAmount, entryId }

  // Track principal withdrawals by date to adjust balance per month
  const principalWdByMonth = {}
  principalWithdrawals.forEach((w) => {
    const d = new Date(w.withdrawalDate)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    principalWdByMonth[key] = (principalWdByMonth[key] || 0) + w.withdrawalAmount
  })

  // For each entry, compute monthly accruals
  let totalVaddiEarned = 0
  entries.forEach((entry) => {
    const months = getMonthList(entry.vaddiStartDate, todayStrVal)
    months.forEach((m) => {
      let vaddiForMonth = 0
      if (entry.vaddiType === 'Monthly') {
        vaddiForMonth = entry.amountGiven * (entry.roiPct / 100)
      } else if (entry.vaddiType === 'Quarterly') {
        // Accrue every 3rd month from start
        const start = new Date(entry.vaddiStartDate)
        const current = new Date(m.year, m.month, 1)
        const monthsDiff = (current.getFullYear() - start.getFullYear()) * 12 + (current.getMonth() - start.getMonth())
        if (monthsDiff > 0 && monthsDiff % 3 === 0) {
          vaddiForMonth = entry.amountGiven * (entry.roiPct / 100) * 3
        }
      } else {
        // Custom — treat as monthly
        vaddiForMonth = entry.amountGiven * (entry.roiPct / 100)
      }
      if (vaddiForMonth > 0) {
        allAccruals.push({
          monthKey: m.key,
          year: m.year,
          month: m.month,
          vaddiAmount: vaddiForMonth,
          entryId: entry.id,
          entryAmount: entry.amountGiven,
          entryRoiPct: entry.roiPct,
          entryVaddiType: entry.vaddiType,
        })
        totalVaddiEarned += vaddiForMonth
      }
    })
  })

  // Aggregate accruals by month
  const accrualByMonth = {}
  allAccruals.forEach((a) => {
    if (!accrualByMonth[a.monthKey]) {
      accrualByMonth[a.monthKey] = {
        monthKey: a.monthKey,
        year: a.year,
        month: a.month,
        label: getMonthName(a.year, a.month),
        totalVaddi: 0,
        entries: [],
      }
    }
    accrualByMonth[a.monthKey].totalVaddi += a.vaddiAmount
    accrualByMonth[a.monthKey].entries.push(a)
  })

  // Sort months
  const sortedAccruals = Object.values(accrualByMonth).sort(
    (a, b) => a.year === b.year ? a.month - b.month : a.year - b.year
  )

  // Determine last vaddi date
  const lastVaddiDate = vaddiWithdrawals.length > 0
    ? vaddiWithdrawals.reduce((latest, w) => {
        const d = w.withdrawalDate || w.entryDate
        return d > latest ? d : latest
      }, '')
    : null

  // For the party, get the active ROI (from latest entry or party)
  const party = financeParties.find((p) => p.id === partyId)
  const activeRoiPct = party?.roiPct ?? (entries.length > 0 ? entries[entries.length - 1].roiPct : 0)
  const vaddiType = party?.vaddiType ?? (entries.length > 0 ? entries[entries.length - 1].vaddiType : 'Monthly')

  return {
    partyId,
    partyName: party?.name ?? '',
    currentBalance,
    activeRoiPct,
    vaddiType,
    totalVaddiEarned,
    vaddiTaken,
    pendingVaddi: totalVaddiEarned - vaddiTaken,
    lastVaddiDate,
    accruals: sortedAccruals,
    entries,
    vaddiWithdrawals,
    principalWithdrawals,
    active: party?.active ?? true,
  }
}

// ── Main Component ─────────────────────────────────────────────────────────

export default function FinanceVaddi() {
  const { currentUser } = useAppStore()
  const t = useTranslation()

  // Compute all party vaddi data
  const allPartyData = useMemo(() => {
    const activeParties = financeParties.filter((p) => p.active)
    return activeParties.map((p) => computePartyVaddi(p.id))
  }, [])

  // State: selected party for monthly view
  const [selectedPartyId, setSelectedPartyId] = useState(null)
  const [monthlyOpen, setMonthlyOpen] = useState(false)

  // State: Withdraw dialog
  const [withdrawDialogOpen, setWithdrawDialogOpen] = useState(false)
  const [withdrawPartyId, setWithdrawPartyId] = useState(null)
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [withdrawPaymentMode, setWithdrawPaymentMode] = useState('Cash')
  const [withdrawRemarks, setWithdrawRemarks] = useState('')

  // State: Adjustment dialog
  const [adjustDialogOpen, setAdjustDialogOpen] = useState(false)
  const [adjustPartyId, setAdjustPartyId] = useState(null)
  const [adjustDirection, setAdjustDirection] = useState('+')
  const [adjustAmount, setAdjustAmount] = useState('')
  const [adjustReason, setAdjustReason] = useState('')

  // State: Local vaddi withdrawals (for adding new ones)
  const [localVaddiWithdrawals, setLocalVaddiWithdrawals] = useState([])
  const [localAdjustments, setLocalAdjustments] = useState([])

  // Search
  const [searchQuery, setSearchQuery] = useState('')

  // Get selected party data
  const selectedPartyData = useMemo(
    () => allPartyData.find((p) => p.partyId === selectedPartyId),
    [allPartyData, selectedPartyId]
  )

  // Recalculate with local withdrawals & adjustments
  const enrichedPartyData = useMemo(() => {
    return allPartyData.map((pd) => {
      const localVaddi = localVaddiWithdrawals.filter((w) => w.partyId === pd.partyId)
      const localAdj = localAdjustments.filter((a) => a.partyId === pd.partyId)
      const extraVaddiTaken = localVaddi.reduce((s, w) => s + w.vaddiAmount, 0)
      const extraEarned = localAdj.reduce((s, a) => s + (a.direction === '+' ? a.amount : -a.amount), 0)
      return {
        ...pd,
        totalVaddiEarned: pd.totalVaddiEarned + extraEarned,
        vaddiTaken: pd.vaddiTaken + extraVaddiTaken,
        pendingVaddi: pd.totalVaddiEarned + extraEarned - pd.vaddiTaken - extraVaddiTaken,
      }
    })
  }, [allPartyData, localVaddiWithdrawals, localAdjustments])

  // Filtered data
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return enrichedPartyData
    const q = searchQuery.toLowerCase()
    return enrichedPartyData.filter(
      (p) =>
        p.partyName.toLowerCase().includes(q) ||
        p.partyId.toLowerCase().includes(q) ||
        p.vaddiType.toLowerCase().includes(q)
    )
  }, [enrichedPartyData, searchQuery])

  // Summary stats
  const summary = useMemo(() => {
    const totalPending = enrichedPartyData.reduce((s, p) => s + Math.max(0, p.pendingVaddi), 0)
    const totalPaid = enrichedPartyData.reduce((s, p) => s + p.vaddiTaken, 0)
    const now = new Date()
    const thisMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    const withdrawnThisMonth = financeVaddiWithdrawals
      .filter((w) => {
        const d = (w.withdrawalDate || w.entryDate || '').substring(0, 7)
        return d === thisMonthKey
      })
      .reduce((s, w) => s + w.vaddiAmount, 0)
    const localThisMonth = localVaddiWithdrawals
      .filter((w) => {
        const d = (w.withdrawalDate || '').substring(0, 7)
        return d === thisMonthKey
      })
      .reduce((s, w) => s + w.vaddiAmount, 0)
    return {
      totalPending,
      totalPaid,
      withdrawnThisMonth: withdrawnThisMonth + localThisMonth,
    }
  }, [enrichedPartyData, localVaddiWithdrawals])

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleOpenWithdraw = useCallback((partyId) => {
    const pd = enrichedPartyData.find((p) => p.partyId === partyId)
    setWithdrawPartyId(partyId)
    setWithdrawAmount(pd ? String(Math.max(0, Math.round(pd.pendingVaddi))) : '')
    setWithdrawPaymentMode('Cash')
    setWithdrawRemarks('')
    setWithdrawDialogOpen(true)
  }, [enrichedPartyData])

  const handleSaveWithdraw = useCallback(() => {
    if (!withdrawPartyId || !withdrawAmount || Number(withdrawAmount) <= 0) return
    const pd = enrichedPartyData.find((p) => p.partyId === withdrawPartyId)
    const newWd = {
      id: `FVW-LOCAL-${Date.now()}`,
      withdrawalDate: todayStr(),
      partyId: withdrawPartyId,
      partyName: pd?.partyName || '',
      vaddiAmount: Number(withdrawAmount),
      paymentMode: withdrawPaymentMode,
      remarks: withdrawRemarks,
    }
    setLocalVaddiWithdrawals((prev) => [...prev, newWd])
    setWithdrawDialogOpen(false)
  }, [withdrawPartyId, withdrawAmount, withdrawPaymentMode, withdrawRemarks, enrichedPartyData])

  const handleOpenAdjust = useCallback((partyId) => {
    const pd = enrichedPartyData.find((p) => p.partyId === partyId)
    setAdjustPartyId(partyId)
    setAdjustDirection('+')
    setAdjustAmount('')
    setAdjustReason('')
    setAdjustDialogOpen(true)
  }, [enrichedPartyData])

  const handleSaveAdjust = useCallback(() => {
    if (!adjustPartyId || !adjustAmount || Number(adjustAmount) <= 0 || !adjustReason.trim()) return
    const pd = enrichedPartyData.find((p) => p.partyId === adjustPartyId)
    const newAdj = {
      id: `ADJ-LOCAL-${Date.now()}`,
      partyId: adjustPartyId,
      partyName: pd?.partyName || '',
      direction: adjustDirection,
      amount: Number(adjustAmount),
      reason: adjustReason,
      date: todayStr(),
    }
    setLocalAdjustments((prev) => [...prev, newAdj])
    setAdjustDialogOpen(false)
  }, [adjustPartyId, adjustDirection, adjustAmount, adjustReason, enrichedPartyData])

  const handleToggleMonthly = useCallback((partyId) => {
    if (selectedPartyId === partyId && monthlyOpen) {
      setMonthlyOpen(false)
    } else {
      setSelectedPartyId(partyId)
      setMonthlyOpen(true)
    }
  }, [selectedPartyId, monthlyOpen])

  // Withdraw party data for dialog
  const withdrawPartyData = useMemo(
    () => enrichedPartyData.find((p) => p.partyId === withdrawPartyId),
    [enrichedPartyData, withdrawPartyId]
  )

  // Adjust party data for dialog
  const adjustPartyData = useMemo(
    () => enrichedPartyData.find((p) => p.partyId === adjustPartyId),
    [enrichedPartyData, adjustPartyId]
  )

  // Vaddi type badge styles
  const vaddiTypeStyles = {
    Monthly: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    Quarterly: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    Custom: { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200' },
  }

  // Payment mode icon
  const PaymentModeIcon = ({ mode }) => {
    switch (mode) {
      case 'Cash': return <Banknote className="size-4" />
      case 'Bank': return <CreditCard className="size-4" />
      case 'UPI': return <Smartphone className="size-4" />
      default: return <Banknote className="size-4" />
    }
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
            <Calculator className="size-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {t('finance.vaddiManagement')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t('app.companyName')} — {t('finance.vaddiManagementPayment')}
            </p>
          </div>
        </div>
        <Badge variant="outline" className="w-fit gap-1.5 text-xs border-amber-200 text-amber-800 bg-amber-50/50 px-3 py-1.5">
          <span className="size-2 rounded-full bg-[#D4A03C] animate-pulse" />
          {enrichedPartyData.length} {t('finance.totalParties')} &middot; {formatINR(summary.totalPending)} {t('finance.pendingVaddi')}
        </Badge>
      </div>

      {/* ── Summary Cards ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="rounded-xl border border-amber-100/50 shadow-sm bg-gradient-to-br from-orange-50/60 to-amber-50/30 hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-100 to-orange-200/60">
              <Clock className="size-6 text-orange-700" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">{t('finance.pendingVaddi')}</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-orange-800">{formatINR(summary.totalPending)}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-amber-100/50 shadow-sm bg-gradient-to-br from-emerald-50/50 to-green-50/30 hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200/60">
              <CheckCircle2 className="size-6 text-emerald-700" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">{t('finance.totalVaddiPaid')}</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-emerald-800">{formatINR(summary.totalPaid)}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-amber-100/50 shadow-sm bg-gradient-to-br from-amber-50/60 to-yellow-50/30 hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-yellow-200/60">
              <Wallet className="size-6 text-amber-700" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">{t('finance.thisMonthWithdrawn')}</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-amber-800">{formatINR(summary.withdrawnThisMonth)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Search Bar ────────────────────────────────────────────────────── */}
      <Card className="rounded-xl border border-amber-100/50 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
            <div className="w-full flex-1 space-y-1.5">
              <Label className="text-[11px] font-medium text-muted-foreground">{t('common.search')}</Label>
              <Input
                placeholder={t('finance.searchParty')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
              />
            </div>
            {searchQuery && (
              <Button variant="ghost" size="sm" className="h-9 gap-1 text-muted-foreground hover:bg-amber-50" onClick={() => setSearchQuery('')}>
                <X className="size-3.5" /> {t('common.clear')}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* ── Vaddi Overview Table ──────────────────────────────────────────── */}
      <Card className="rounded-xl border border-amber-100/50 shadow-sm overflow-hidden">
        <CardHeader className="pb-3 border-b border-amber-100/40 bg-gradient-to-r from-amber-50/40 to-orange-50/20 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="size-2 rounded-full bg-[#C4652A]" />
              <CardTitle className="text-base text-[#3D2B1F]">
                {t('finance.vaddiOverview')}
              </CardTitle>
            </div>
            <Badge variant="outline" className="text-[10px] border-amber-200 text-amber-700 bg-amber-50/50">
              {filteredData.length} {t('finance.totalParties')}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                  <TableHead className="text-white font-semibold text-xs">{t('finance.partyName')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('finance.balance')} (₹)</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-center">{t('finance.roiPct')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('finance.vaddiEarned')} (₹)</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('finance.vaddiTaken')} (₹)</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('finance.pendingVaddi')} (₹)</TableHead>
                  <TableHead className="text-white font-semibold text-xs">{t('finance.lastVaddiDate')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-center">{t('common.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Calculator className="size-8 text-muted-foreground/30" />
                        <p className="text-sm">{t('finance.noPartiesFoundVaddi')}</p>
                        <p className="text-xs text-muted-foreground/60">{t('finance.changeFiltersOrAdd')}</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredData.map((pd, idx) => {
                    const vaddiStyle = vaddiTypeStyles[pd.vaddiType] || vaddiTypeStyles.Monthly
                    const isSelected = selectedPartyId === pd.partyId && monthlyOpen

                    return (
                      <React.Fragment key={pd.partyId}>
                        <TableRow className={`group transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'} hover:bg-amber-50/40`}>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-[#3D2B1F]">{pd.partyName}</span>
                              <span className="text-[10px] text-muted-foreground font-mono">{pd.partyId}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-sm font-bold font-mono tabular-nums text-[#3D2B1F]">{formatINR(pd.currentBalance)}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <Badge variant="outline" className={`text-[10px] font-semibold px-2 py-0.5 ${vaddiStyle.bg} ${vaddiStyle.text} ${vaddiStyle.border}`}>
                                {pd.activeRoiPct}%
                              </Badge>
                              <Badge variant="outline" className={`text-[9px] px-1.5 py-0 ${vaddiStyle.bg} ${vaddiStyle.text} ${vaddiStyle.border}`}>
                                {pd.vaddiType}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-sm font-semibold font-mono tabular-nums text-emerald-700">{formatINR(pd.totalVaddiEarned)}</span>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-sm font-semibold font-mono tabular-nums text-amber-700">{formatINR(pd.vaddiTaken)}</span>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className={`text-sm font-bold font-mono tabular-nums ${pd.pendingVaddi > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                              {formatINR(pd.pendingVaddi)}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {pd.lastVaddiDate
                              ? new Date(pd.lastVaddiDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })
                              : <span className="text-muted-foreground/40">—</span>
                            }
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-center gap-1">
                              <TooltipProvider delayDuration={200}>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="size-7 text-[#8B4513] hover:bg-amber-50"
                                      onClick={() => handleOpenWithdraw(pd.partyId)}
                                    >
                                      <ArrowDownToLine className="size-3.5" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent side="bottom" className="text-xs">{t('finance.vaddiWithdrawal')}</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>

                              <TooltipProvider delayDuration={200}>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="size-7 text-emerald-600 hover:bg-emerald-50"
                                      onClick={() => {
                                        // Simple print receipt stub
                                        const receiptData = `Party: ${pd.partyName}\nBalance: ${formatINR(pd.currentBalance)}\nVaddi Earned: ${formatINR(pd.totalVaddiEarned)}\nVaddi Taken: ${formatINR(pd.vaddiTaken)}\nPending: ${formatINR(pd.pendingVaddi)}`
                                        const win = window.open('', '_blank', 'width=400,height=400')
                                        if (win) {
                                          win.document.write(`<html><head><title>Vaddi Receipt - ${pd.partyName}</title><style>body{font-family:monospace;padding:20px;}h2{color:#3D2B1F;}pre{background:#f5f0eb;padding:12px;border-radius:8px;}</style></head><body><h2>${t('finance.vaddiReceipt')}</h2><pre>${receiptData}</pre><p style="margin-top:16px;color:#999;font-size:12px;">${t('app.companyName')} &mdash; ${new Date().toLocaleDateString('en-IN')}</p></body></html>`)
                                          win.document.close()
                                        }
                                      }}
                                    >
                                      <Printer className="size-3.5" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent side="bottom" className="text-xs">{t('finance.printReceipt')}</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>

                              <TooltipProvider delayDuration={200}>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="size-7 text-violet-600 hover:bg-violet-50"
                                      onClick={() => handleOpenAdjust(pd.partyId)}
                                    >
                                      <Sliders className="size-3.5" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent side="bottom" className="text-xs">{t('finance.addAdjustment')}</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>

                              <TooltipProvider delayDuration={200}>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className={`size-7 ${isSelected ? 'text-[#C4652A] bg-amber-50' : 'text-[#8B4513] hover:bg-amber-50'}`}
                                      onClick={() => handleToggleMonthly(pd.partyId)}
                                    >
                                      {isSelected ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent side="bottom" className="text-xs">{t('finance.monthlyVaddiBreakdown')}</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                        </TableRow>

                        {/* ── Monthly Accrual View (Collapsible row) ──────────── */}
                        {isSelected && (
                          <TableRow className="bg-amber-50/30">
                            <TableCell colSpan={8} className="p-0">
                              <div className="p-4 border-t border-amber-100/60">
                                <div className="flex items-center gap-2 mb-3">
                                  <CalendarDays className="size-4 text-[#8B4513]" />
                                  <span className="text-sm font-semibold text-[#3D2B1F]">
                                    {t('finance.monthlyVaddiBreakdown')} &mdash; {pd.partyName}
                                  </span>
                                  <Badge variant="outline" className="text-[10px] border-amber-200 text-amber-700 bg-amber-50/50 ml-2">
                                    {pd.accruals.length} {t('finance.monthly')}
                                  </Badge>
                                </div>

                                {/* Check which months are already paid */}
                                {pd.accruals.length === 0 ? (
                                  <p className="text-sm text-muted-foreground py-4 text-center">{t('finance.noVaddiAccrued')}</p>
                                ) : (
                                  <div className="overflow-x-auto rounded-lg border border-amber-100/60">
                                    <Table>
                                      <TableHeader>
                                        <TableRow className="bg-gradient-to-r from-amber-100/80 to-amber-50/80">
                                          <TableHead className="text-[#3D2B1F] font-semibold text-xs">{t('common.date')}</TableHead>
                                          <TableHead className="text-[#3D2B1F] font-semibold text-xs text-right">{t('finance.balance')} (₹)</TableHead>
                                          <TableHead className="text-[#3D2B1F] font-semibold text-xs text-center">{t('finance.roiPct')}</TableHead>
                                          <TableHead className="text-[#3D2B1F] font-semibold text-xs text-right">{t('finance.vaddi')} (₹)</TableHead>
                                          <TableHead className="text-[#3D2B1F] font-semibold text-xs text-center">{t('common.status')}</TableHead>
                                        </TableRow>
                                      </TableHeader>
                                      <TableBody>
                                        {pd.accruals.map((accrual, aIdx) => {
                                          // Determine if this month's vaddi has been paid
                                          const accrualMonthDate = new Date(accrual.year, accrual.month + 1, 0)
                                          const isPaid = pd.vaddiWithdrawals.some((w) => {
                                            const wdDate = new Date(w.withdrawalDate || w.entryDate || '')
                                            return wdDate <= accrualMonthDate
                                          })
                                          // For a more accurate check: see if there's a withdrawal on or before this month
                                          const paidUpTo = pd.vaddiWithdrawals.reduce((latest, w) => {
                                            const d = w.withdrawalDate || w.entryDate || ''
                                            return d > latest ? d : latest
                                          }, '')
                                          const accrualEnd = `${accrual.year}-${String(accrual.month + 1).padStart(2, '0')}-28`
                                          const isPaidMonth = paidUpTo >= `${accrual.year}-${String(accrual.month + 1).padStart(2, '0')}-01`
                                          const isLastFewMonths = aIdx >= pd.accruals.length - 2

                                          return (
                                            <TableRow key={accrual.monthKey} className={`${aIdx % 2 === 0 ? 'bg-white' : 'bg-amber-50/10'}`}>
                                              <TableCell className="text-xs font-medium text-foreground">{accrual.label}</TableCell>
                                              <TableCell className="text-right text-xs font-mono tabular-nums text-[#3D2B1F]">
                                                {formatINR(accrual.entries.reduce((s, e) => s + e.entryAmount, 0))}
                                              </TableCell>
                                              <TableCell className="text-center">
                                                <div className="flex items-center justify-center gap-1 flex-wrap">
                                                  {accrual.entries.map((e, eIdx) => (
                                                    <Badge key={eIdx} variant="outline" className="text-[9px] px-1.5 py-0 bg-amber-50/50 text-amber-700 border-amber-200/60">
                                                      {e.entryRoiPct}%{e.entryVaddiType !== 'Monthly' ? ` (${e.entryVaddiType.charAt(0)})` : ''}
                                                    </Badge>
                                                  ))}
                                                </div>
                                              </TableCell>
                                              <TableCell className="text-right text-xs font-semibold font-mono tabular-nums text-emerald-700">
                                                {formatINR(accrual.totalVaddi)}
                                              </TableCell>
                                              <TableCell className="text-center">
                                                {isPaidMonth ? (
                                                  <Badge variant="outline" className="gap-1 text-[10px] px-2 py-0.5 bg-emerald-50 text-emerald-700 border-emerald-200">
                                                    <CheckCircle2 className="size-3" /> {t('common.paid')}
                                                  </Badge>
                                                ) : (
                                                  <Badge variant="outline" className="gap-1 text-[10px] px-2 py-0.5 bg-orange-50 text-orange-700 border-orange-200">
                                                    <Clock className="size-3" /> {t('common.pending')}
                                                  </Badge>
                                                )}
                                              </TableCell>
                                            </TableRow>
                                          )
                                        })}
                                        {/* Totals row */}
                                        <TableRow className="bg-gradient-to-r from-amber-50/60 to-orange-50/40 font-semibold">
                                          <TableCell className="text-xs text-[#3D2B1F]">{t('common.total')}</TableCell>
                                          <TableCell className="text-right text-xs font-mono tabular-nums text-[#3D2B1F]">{formatINR(pd.currentBalance)}</TableCell>
                                          <TableCell />
                                          <TableCell className="text-right text-xs font-bold font-mono tabular-nums text-emerald-700">{formatINR(pd.totalVaddiEarned)}</TableCell>
                                          <TableCell className="text-center">
                                            <Badge className="gap-1 text-[10px] bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] text-white border-0 px-2">
                                              {t('finance.pendingVaddiLabel')}: {formatINR(pd.pendingVaddi)}
                                            </Badge>
                                          </TableCell>
                                        </TableRow>
                                      </TableBody>
                                    </Table>
                                  </div>
                                )}

                                {/* Entry-level details */}
                                <div className="mt-4">
                                  <div className="flex items-center gap-2 mb-2">
                                    <FileText className="size-4 text-[#8B4513]" />
                                    <span className="text-xs font-semibold text-[#3D2B1F]">{t('finance.entryDetails')}</span>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {pd.entries.map((entry) => (
                                      <div key={entry.id} className="rounded-lg border border-amber-100/60 bg-white p-3 text-xs space-y-1">
                                        <div className="flex items-center justify-between">
                                          <span className="font-mono font-semibold text-[#3D2B1F]">{entry.id}</span>
                                          <Badge variant="outline" className="text-[9px] px-1.5 py-0 bg-amber-50 text-amber-700 border-amber-200/60">
                                            {entry.vaddiType}
                                          </Badge>
                                        </div>
                                        <div className="flex justify-between text-muted-foreground">
                                          <span>{t('common.amount')}</span>
                                          <span className="font-mono font-semibold text-[#3D2B1F]">{formatINR(entry.amountGiven)}</span>
                                        </div>
                                        <div className="flex justify-between text-muted-foreground">
                                          <span>ROI</span>
                                          <span className="font-semibold">{entry.roiPct}%</span>
                                        </div>
                                        <div className="flex justify-between text-muted-foreground">
                                          <span>{t('finance.vaddiStartLabel')}</span>
                                          <span>{new Date(entry.vaddiStartDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}</span>
                                        </div>
                                        <div className="flex justify-between text-muted-foreground">
                                          <span>{t('finance.modeLabel')}</span>
                                          <span className="flex items-center gap-1">
                                            <PaymentModeIcon mode={entry.paymentMode} />
                                            {entry.paymentMode}
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Recent vaddi withdrawals for this party */}
                                {pd.vaddiWithdrawals.length > 0 && (
                                  <div className="mt-4">
                                    <div className="flex items-center gap-2 mb-2">
                                      <ArrowDownToLine className="size-4 text-emerald-600" />
                                      <span className="text-xs font-semibold text-[#3D2B1F]">{t('finance.recentVaddiWithdrawals')}</span>
                                    </div>
                                    <div className="flex gap-2 flex-wrap">
                                      {pd.vaddiWithdrawals.map((vw) => (
                                        <div key={vw.id} className="rounded-lg border border-emerald-100/60 bg-emerald-50/40 px-3 py-2 text-xs space-y-0.5">
                                          <div className="font-mono font-semibold text-emerald-800">{formatINR(vw.vaddiAmount)}</div>
                                          <div className="text-muted-foreground">
                                            {new Date(vw.withdrawalDate || vw.entryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} &middot; {vw.paymentMode}
                                          </div>
                                          {vw.remarks && <div className="text-muted-foreground/70 italic">{vw.remarks}</div>}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Local adjustments for this party */}
                                {localAdjustments.filter((a) => a.partyId === pd.partyId).length > 0 && (
                                  <div className="mt-4">
                                    <div className="flex items-center gap-2 mb-2">
                                      <Sliders className="size-4 text-violet-600" />
                                      <span className="text-xs font-semibold text-[#3D2B1F]">{t('finance.adjustments')}</span>
                                    </div>
                                    <div className="flex gap-2 flex-wrap">
                                      {localAdjustments.filter((a) => a.partyId === pd.partyId).map((adj) => (
                                        <div key={adj.id} className={`rounded-lg border px-3 py-2 text-xs space-y-0.5 ${adj.direction === '+' ? 'border-emerald-100/60 bg-emerald-50/40' : 'border-red-100/60 bg-red-50/40'}`}>
                                          <div className={`font-mono font-semibold ${adj.direction === '+' ? 'text-emerald-800' : 'text-red-800'}`}>
                                            {adj.direction === '+' ? '+' : '-'}{formatINR(adj.amount)}
                                          </div>
                                          <div className="text-muted-foreground">{adj.reason}</div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* ── Withdraw Vaddi Dialog ──────────────────────────────────────────── */}
      <Dialog open={withdrawDialogOpen} onOpenChange={setWithdrawDialogOpen}>
        <DialogContent className="sm:max-w-[480px] border-amber-100/60">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#C4652A] to-[#D4A03C]">
                <ArrowDownToLine className="size-4 text-white" />
              </div>
              <div>
                <DialogTitle className="text-[#3D2B1F]">
                  {t('finance.vaddiWithdrawal')}
                </DialogTitle>
                <DialogDescription className="text-xs">
                  {t('finance.vaddiManagementPayment')}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {withdrawPartyData && (
            <div className="space-y-4">
              {/* Party info */}
              <div className="rounded-lg bg-amber-50/50 border border-amber-100/60 p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{t('finance.partyLabel')}</span>
                  <span className="text-sm font-semibold text-[#3D2B1F]">{withdrawPartyData.partyName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{t('finance.balanceLabel')}</span>
                  <span className="text-sm font-mono font-semibold text-[#3D2B1F]">{formatINR(withdrawPartyData.currentBalance)}</span>
                </div>
                <Separator className="bg-amber-200/40" />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{t('finance.pendingVaddiLabel')}</span>
                  <span className="text-sm font-bold font-mono text-red-600">{formatINR(withdrawPartyData.pendingVaddi)}</span>
                </div>
              </div>

              {/* Vaddi Amount */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">{t('finance.vaddiAmountLabel')} <span className="text-red-400">*</span></Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-bold text-[#C4652A]">₹</span>
                  <Input
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="h-12 pl-8 text-xl font-bold font-mono tabular-nums border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                    placeholder="0"
                    max={withdrawPartyData.pendingVaddi}
                  />
                </div>
                {Number(withdrawAmount) > withdrawPartyData.pendingVaddi && (
                  <p className="text-[10px] text-red-500 flex items-center gap-1">
                    <AlertCircle className="size-3" /> {t('finance.amountExceedsPendingVaddi')}
                  </p>
                )}
              </div>

              {/* Payment Mode */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">{t('finance.paymentTypeLabel')}</Label>
                <Select value={withdrawPaymentMode} onValueChange={setWithdrawPaymentMode}>
                  <SelectTrigger className="w-full h-10 border-amber-200/60">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">
                      <span className="flex items-center gap-2"><Banknote className="size-4" /> {t('finance.cashLabel')}</span>
                    </SelectItem>
                    <SelectItem value="Bank">
                      <span className="flex items-center gap-2"><CreditCard className="size-4" /> {t('finance.bankLabel')}</span>
                    </SelectItem>
                    <SelectItem value="UPI">
                      <span className="flex items-center gap-2"><Smartphone className="size-4" /> {t('finance.upiLabel')}</span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Remarks */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">{t('finance.remarksLabel')}</Label>
                <Textarea
                  value={withdrawRemarks}
                  onChange={(e) => setWithdrawRemarks(e.target.value)}
                  className="border-amber-200/60 focus-visible:ring-[#C4652A]/30 min-h-[80px]"
                  placeholder={t('finance.additionalNotes')}
                />
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" className="border-amber-200/60 text-[#8B4513] hover:bg-amber-50" onClick={() => setWithdrawDialogOpen(false)}>
              <X className="size-4 mr-1" /> {t('finance.cancelLabel')}
            </Button>
            <Button
              className="gap-1.5 bg-gradient-to-r from-[#8B4513] to-[#C4652A] text-white shadow-md shadow-[#C4652A]/20 hover:scale-[1.02] transition-transform border-0"
              onClick={handleSaveWithdraw}
              disabled={!withdrawAmount || Number(withdrawAmount) <= 0}
            >
              <Save className="size-4" /> {t('finance.saveLabel')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Add Adjustment Dialog ──────────────────────────────────────────── */}
      <Dialog open={adjustDialogOpen} onOpenChange={setAdjustDialogOpen}>
        <DialogContent className="sm:max-w-[480px] border-amber-100/60">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-violet-700">
                <Sliders className="size-4 text-white" />
              </div>
              <div>
                <DialogTitle className="text-[#3D2B1F]">
                  {t('finance.addVaddiAdjustment')}
                </DialogTitle>
                <DialogDescription className="text-xs">
                  {t('finance.deductVaddiAdjustment')}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {adjustPartyData && (
            <div className="space-y-4">
              {/* Party info */}
              <div className="rounded-lg bg-violet-50/40 border border-violet-100/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{t('finance.partyLabel')}</span>
                  <span className="text-sm font-semibold text-[#3D2B1F]">{adjustPartyData.partyName}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-muted-foreground">{t('finance.currentEarned')}</span>
                  <span className="text-sm font-mono font-semibold text-emerald-700">{formatINR(adjustPartyData.totalVaddiEarned)}</span>
                </div>
              </div>

              {/* Direction Toggle */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">{t('finance.adjustmentType')}</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={adjustDirection === '+' ? 'default' : 'outline'}
                    className={`flex-1 gap-1.5 h-10 ${adjustDirection === '+' ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-0' : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'}`}
                    onClick={() => setAdjustDirection('+')}
                  >
                    <Plus className="size-4" /> {t('finance.addLabel')}
                  </Button>
                  <Button
                    type="button"
                    variant={adjustDirection === '-' ? 'default' : 'outline'}
                    className={`flex-1 gap-1.5 h-10 ${adjustDirection === '-' ? 'bg-red-600 hover:bg-red-700 text-white border-0' : 'border-red-200 text-red-700 hover:bg-red-50'}`}
                    onClick={() => setAdjustDirection('-')}
                  >
                    <Minus className="size-4" /> {t('finance.deductLabel')}
                  </Button>
                </div>
              </div>

              {/* Adjustment Amount */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">{t('finance.adjustmentAmountLabel')} <span className="text-red-400">*</span></Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-bold text-[#C4652A]">
                    {adjustDirection === '+' ? '+₹' : '-₹'}
                  </span>
                  <Input
                    type="number"
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(e.target.value)}
                    className="h-12 pl-10 text-xl font-bold font-mono tabular-nums border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Reason */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">{t('finance.reasonLabel')} <span className="text-red-400">*</span></Label>
                <Textarea
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="border-amber-200/60 focus-visible:ring-[#C4652A]/30 min-h-[80px]"
                  placeholder={t('finance.adjustmentReason')}
                />
              </div>

              {/* Preview */}
              {adjustAmount && Number(adjustAmount) > 0 && (
                <div className="rounded-lg bg-amber-50/50 border border-amber-100/60 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{t('finance.newEarned')}</span>
                    <span className={`text-sm font-bold font-mono ${adjustDirection === '+' ? 'text-emerald-700' : 'text-red-600'}`}>
                      {formatINR(adjustPartyData.totalVaddiEarned + (adjustDirection === '+' ? Number(adjustAmount) : -Number(adjustAmount)))}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-muted-foreground">{t('finance.newPending')}</span>
                    <span className="text-sm font-bold font-mono text-[#3D2B1F]">
                      {formatINR(adjustPartyData.pendingVaddi + (adjustDirection === '+' ? Number(adjustAmount) : -Number(adjustAmount)))}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" className="border-amber-200/60 text-[#8B4513] hover:bg-amber-50" onClick={() => setAdjustDialogOpen(false)}>
              <X className="size-4 mr-1" /> {t('finance.cancelLabel')}
            </Button>
            <Button
              className="gap-1.5 bg-gradient-to-r from-violet-600 to-violet-700 text-white shadow-md shadow-violet-600/20 hover:scale-[1.02] transition-transform border-0"
              onClick={handleSaveAdjust}
              disabled={!adjustAmount || Number(adjustAmount) <= 0 || !adjustReason.trim()}
            >
              <Save className="size-4" /> {t('finance.saveLabel')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
