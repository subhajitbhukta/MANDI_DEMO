
import React, { useState, useMemo, useCallback, useRef } from 'react'
import {
  FileText, Printer, Download, FileSpreadsheet, IndianRupee,
  CalendarDays, User, Phone, MapPin, Users, Percent, Tag,
  ArrowUpRight, ArrowDownRight, CircleDot, ChevronDown,
  Wallet, TrendingUp, CreditCard, Banknote, Receipt, Scale,
  Clock, CheckCircle2, AlertCircle, Minus, CircleDollarSign,
  Landmark, ArrowRight, Info, Smartphone,
} from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'

import {
  financeParties, financeAmountEntries, financeVaddiWithdrawals, financeAmountWithdrawals,
} from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'
import { useTranslation } from '@/lib/i18n/use-translation'

// ═══════════════════════════════════════════════════════════════════════════
// DESIGN SYSTEM CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════

const COLORS = {
  primary: '#C4652A',
  gold: '#D4A03C',
  dark: '#3D2B1F',
  accent: '#8B4513',
}

const formatINR = (n) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })

const formatDate = (dateStr, locale = 'en-IN') => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString(locale, {
    day: '2-digit', month: 'short', year: '2-digit',
  })
}

const formatDateFull = (dateStr, locale = 'en-IN') => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString(locale, {
    day: '2-digit', month: 'long', year: 'numeric',
  })
}

// ═══════════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════════

const paymentModeIcon = (mode) => {
  switch (mode) {
    case 'Cash': return <Banknote className="size-3.5 text-emerald-600" />
    case 'Bank': return <Landmark className="size-3.5 text-sky-600" />
    case 'UPI': return <Smartphone className="size-3.5 text-violet-600" />
    case 'Cheque': return <FileText className="size-3.5 text-amber-600" />
    default: return <CreditCard className="size-3.5 text-gray-500" />
  }
}

const paymentModeBadge = (mode, t) => {
  const styles = {
    Cash: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Bank: 'bg-sky-50 text-sky-700 border-sky-200',
    UPI: 'bg-violet-50 text-violet-700 border-violet-200',
    Cheque: 'bg-amber-50 text-amber-700 border-amber-200',
  }
  const icons = {
    Cash: Banknote,
    Bank: Landmark,
    UPI: Smartphone,
    Cheque: FileText,
  }
  const modeKeyMap = { Cash: 'finance.cashLabel', Bank: 'finance.bankLabel', UPI: 'finance.upiLabel', Cheque: 'finance.cashLabel' }
  const Icon = icons[mode] || CreditCard
  const style = styles[mode] || 'bg-gray-50 text-gray-700 border-gray-200'
  const label = t ? t(modeKeyMap[mode] || 'common.cash') : mode
  return (
    <Badge variant="outline" className={`gap-1 text-[10px] font-medium px-2 py-0.5 ${style}`}>
      <Icon className="size-3" />
      {label}
    </Badge>
  )
}

const vaddiTypeBadge = (type, t) => {
  const styles = {
    Monthly: 'bg-amber-50 text-amber-700 border-amber-200',
    Quarterly: 'bg-sky-50 text-sky-700 border-sky-200',
    Custom: 'bg-violet-50 text-violet-700 border-violet-200',
  }
  const typeKeyMap = { Monthly: 'finance.monthlyLabel', Quarterly: 'finance.quarterlyLabel', Custom: 'finance.customLabel' }
  const style = styles[type] || 'bg-gray-50 text-gray-700 border-gray-200'
  const label = t ? t(typeKeyMap[type] || type) : type
  return (
    <Badge variant="outline" className={`text-[10px] font-medium px-2 py-0.5 ${style}`}>
      {label}
    </Badge>
  )
}

const statusBadge = (active, t) => {
  if (active) {
    return (
      <Badge className="gap-1 text-[10px] font-medium px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50">
        <CheckCircle2 className="size-3" /> {t('common.active')}
      </Badge>
    )
  }
  return (
    <Badge className="gap-1 text-[10px] font-medium px-2.5 py-0.5 bg-red-50 text-red-600 border border-red-200 hover:bg-red-50">
      <AlertCircle className="size-3" /> {t('common.closed')}
    </Badge>
  )
}

const withdrawalTypeBadge = (isFull, t) => {
  if (isFull) {
    return (
      <Badge className="gap-1 text-[10px] font-medium px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 hover:bg-red-50">
        {t('common.full')}
      </Badge>
    )
  }
  return (
    <Badge className="gap-1 text-[10px] font-medium px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-50">
      {t('common.partial')}
    </Badge>
  )
}

// Generate monthly vaddi accrual data for a party
const generateVaddiAccrual = (partyId, locale = 'en-IN') => {
  const entries = financeAmountEntries.filter((e) => e.partyId === partyId)
  const withdrawals = financeAmountWithdrawals.filter((w) => w.partyId === partyId)

  if (entries.length === 0) return []

  // Sort entries by vaddi start date
  const sortedEntries = [...entries].sort((a, b) =>
    a.vaddiStartDate.localeCompare(b.vaddiStartDate)
  )

  const accruals = []
  let runningBalance = 0

  // Find the earliest vaddi start date
  const earliestDate = new Date(sortedEntries[0].vaddiStartDate)
  const now = new Date()

  // Track running balance month by month
  let currentMonth = new Date(earliestDate.getFullYear(), earliestDate.getMonth(), 1)

  while (currentMonth <= now) {
    const monthStr = currentMonth.toISOString().slice(0, 7)
    const monthLabel = currentMonth.toLocaleDateString(locale, {
      month: 'short', year: '2-digit',
    })

    // Add any entries that start this month
    sortedEntries.forEach((entry) => {
      const entryMonth = entry.vaddiStartDate.slice(0, 7)
      if (entryMonth === monthStr) {
        runningBalance += entry.amountGiven
      }
    })

    // Subtract any withdrawals this month
    withdrawals.forEach((w) => {
      const wMonth = w.withdrawalDate.slice(0, 7)
      if (wMonth === monthStr) {
        runningBalance -= w.withdrawalAmount
      }
    })

    if (runningBalance > 0) {
      // Find the weighted average ROI for this balance
      const activeEntries = sortedEntries.filter(
        (e) => e.vaddiStartDate.slice(0, 7) <= monthStr
      )
      const totalWeightedRoi = activeEntries.reduce(
        (sum, e) => sum + e.roiPct * e.amountGiven, 0
      )
      const totalAmount = activeEntries.reduce((sum, e) => sum + e.amountGiven, 0)
      const avgRoi = totalAmount > 0 ? totalWeightedRoi / totalAmount : 0
      const vaddiAmount = Math.round((runningBalance * avgRoi) / 100)

      // Check if vaddi was withdrawn for this month
      const vaddiW = financeVaddiWithdrawals.filter(
        (v) => v.partyId === partyId && v.withdrawalDate?.slice(0, 7) === monthStr
      )
      const vaddiPaid = vaddiW.reduce((s, v) => s + v.vaddiAmount, 0)

      let status = 'Accrued'
      if (vaddiPaid >= vaddiAmount && vaddiAmount > 0) status = 'Paid'
      else if (vaddiPaid > 0) status = 'Partially Paid'

      accruals.push({
        month: monthLabel,
        monthKey: monthStr,
        balance: runningBalance,
        roiPct: avgRoi,
        vaddiAmount,
        vaddiPaid,
        status,
      })
    }

    // Move to next month
    currentMonth = new Date(
      currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1
    )
  }

  return accruals
}

// ═══════════════════════════════════════════════════════════════════════════
// SECTION HEADER COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

function SectionHeader({ icon: Icon, label, color = COLORS.primary, count, children }) {
  const t = useTranslation()
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div
          className="flex size-8 shrink-0 items-center justify-center rounded-lg shadow-sm"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="size-4" style={{ color }} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-foreground/90">{label}</h3>
          {count !== undefined && (
            <p className="text-[10px] text-muted-foreground">{count} {t('common.entries')}</p>
          )}
        </div>
      </div>
      {children}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// SUMMARY ROW COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

function SummaryRow({ label, value, icon: Icon, color = COLORS.dark, isBold = false, isLarge = false }) {
  return (
    <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-white/60 hover:bg-white/80 transition-colors">
      <div className="flex items-center gap-2.5">
        {Icon && (
          <div
            className="flex size-7 shrink-0 items-center justify-center rounded-md"
            style={{ backgroundColor: `${color}12` }}
          >
            <Icon className="size-3.5" style={{ color }} />
          </div>
        )}
        <span className={`text-sm ${isBold ? 'font-bold' : 'font-medium'} text-foreground/80`}>
          {label}
        </span>
      </div>
      <span
        className={`font-mono tabular-nums ${isLarge ? 'text-xl' : 'text-base'} ${isBold ? 'font-extrabold' : 'font-bold'}`}
        style={{ color }}
      >
        {value}
      </span>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// EMPTY STATE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

function EmptyState({ icon: Icon, message }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
      <Icon className="size-8 mb-2 opacity-30" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default function FinanceStatement() {
  const { currentUser, language } = useAppStore()
  const t = useTranslation()
  const printRef = useRef(null)
  const localeMap = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN' }
  const locale = localeMap[language] || 'en-IN'

  const [selectedPartyId, setSelectedPartyId] = useState(financeParties[0]?.id || '')

  // ── Derived data ───────────────────────────────────────────────────────
  const party = useMemo(
    () => financeParties.find((p) => p.id === selectedPartyId),
    [selectedPartyId]
  )

  const amountEntries = useMemo(
    () => financeAmountEntries.filter((e) => e.partyId === selectedPartyId)
      .sort((a, b) => a.entryDate.localeCompare(b.entryDate)),
    [selectedPartyId]
  )

  const vaddiAccruals = useMemo(
    () => generateVaddiAccrual(selectedPartyId, locale),
    [selectedPartyId, locale]
  )

  const vaddiWithdrawals = useMemo(
    () => financeVaddiWithdrawals.filter((v) => v.partyId === selectedPartyId)
      .sort((a, b) => (a.withdrawalDate || a.entryDate || '').localeCompare(b.withdrawalDate || b.entryDate || '')),
    [selectedPartyId]
  )

  const amountWithdrawals = useMemo(
    () => financeAmountWithdrawals.filter((w) => w.partyId === selectedPartyId)
      .sort((a, b) => a.withdrawalDate.localeCompare(b.withdrawalDate)),
    [selectedPartyId]
  )

  // ── Summary calculations ───────────────────────────────────────────────
  const summary = useMemo(() => {
    const totalAmountGiven = amountEntries.reduce((s, e) => s + e.amountGiven, 0)
    const totalVaddiAdded = vaddiAccruals.reduce((s, v) => s + v.vaddiAmount, 0)
    const totalVaddiPaid = vaddiWithdrawals.reduce((s, v) => s + v.vaddiAmount, 0)
    const totalAmountWithdrawn = amountWithdrawals.reduce((s, w) => s + w.withdrawalAmount, 0)
    const closingBalance = totalAmountGiven - totalAmountWithdrawn

    return {
      totalAmountGiven,
      totalVaddiAdded,
      totalVaddiPaid,
      totalAmountWithdrawn,
      closingBalance,
      pendingVaddi: totalVaddiAdded - totalVaddiPaid,
    }
  }, [amountEntries, vaddiAccruals, vaddiWithdrawals, amountWithdrawals])

  // ── Action handlers ────────────────────────────────────────────────────
  const handlePrint = useCallback(() => {
    window.print()
  }, [])

  const handlePdfExport = useCallback(() => {
    // Simulate PDF export
    const toast = document.createElement('div')
    toast.className = 'fixed top-4 right-4 z-[9999] flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-lg animate-in fade-in slide-in-from-top-2'
    toast.innerHTML = `<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> ${t('finance.pdfExportPreparing')}`
    document.body.appendChild(toast)
    setTimeout(() => {
      toast.style.opacity = '0'
      toast.style.transition = 'opacity 0.3s'
      setTimeout(() => toast.remove(), 300)
    }, 2500)
  }, [])

  const handleExcelExport = useCallback(() => {
    // Simulate Excel export
    const toast = document.createElement('div')
    toast.className = 'fixed top-4 right-4 z-[9999] flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-lg animate-in fade-in slide-in-from-top-2'
    toast.innerHTML = `<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> ${t('finance.excelExportPreparing')}`
    document.body.appendChild(toast)
    setTimeout(() => {
      toast.style.opacity = '0'
      toast.style.transition = 'opacity 0.3s'
      setTimeout(() => toast.remove(), 300)
    }, 2500)
  }, [])

  // ═══════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════

  return (
    <div className="space-y-6 print:p-0">
      {/* ═══════════════════════════════════════════════════════════════════
          PAGE HEADER
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#C4652A] to-[#D4A03C] shadow-lg shadow-[#C4652A]/20">
            <FileText className="size-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {t('finance.statement')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t('app.companyName')} — {t('finance.financialStatement')}
            </p>
          </div>
        </div>

        {/* Party Selector */}
        <div className="flex items-center gap-3">
          <div className="w-[260px]">
            <Select value={selectedPartyId} onValueChange={setSelectedPartyId}>
              <SelectTrigger className="w-full border-amber-200/60 focus-visible:ring-[#C4652A]/30 bg-white">
                <SelectValue placeholder={t('common.selectParty')} />
              </SelectTrigger>
              <SelectContent>
                {financeParties.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    <span className="font-medium">{p.name}</span>
                    <span className="text-muted-foreground ml-2 text-xs">({p.id})</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Badge
            variant="outline"
            className="gap-1.5 text-xs border-amber-200 text-amber-800 bg-amber-50/50 px-3 py-1.5"
          >
            <span className="size-2 rounded-full bg-[#C4652A] animate-pulse" />
            {party?.active ? t('common.active') : t('common.closed')}
          </Badge>
        </div>
      </div>

      {/* ── Print-only Header ──────────────────────────────────────────── */}
      <div className="hidden print:block print:mb-6">
        <div className="text-center border-b-2 border-[#3D2B1F] pb-4 mb-4">
          <h1 className="text-xl font-extrabold text-[#3D2B1F]">
            {t('app.companyName')}
          </h1>
          <p className="text-sm text-[#8B4513]">{t('app.companyName')}</p>
          <p className="text-xs text-gray-600 mt-1">
            {t('app.address')}
          </p>
          <Separator className="my-3 bg-[#3D2B1F]/30" />
          <h2 className="text-lg font-bold text-[#3D2B1F]">
            {t('finance.financePartyStatement')}
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            {t('finance.partyLabel')}: {party?.name} &middot; {t('finance.mobile')}: {party?.mobile} &middot;
            {t('common.date')}: {new Date().toLocaleDateString(locale, { day: '2-digit', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION: PARTY INFO CARD
          ═══════════════════════════════════════════════════════════════════ */}
      {party && (
        <Card className="rounded-xl border border-amber-100/50 shadow-sm overflow-hidden print:shadow-none print:border print:border-gray-300">
          <CardHeader className="pb-3 border-b border-amber-100/40 bg-gradient-to-r from-amber-50/40 to-orange-50/20 print:bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="size-2.5 rounded-full bg-[#C4652A]" />
                <CardTitle className="text-base text-[#3D2B1F]">
                  {t('finance.partyInformation')}
                </CardTitle>
              </div>
              {statusBadge(party.active, t)}
            </div>
          </CardHeader>
          <CardContent className="pt-5 print:pt-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-4">
              {/* Name */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <User className="size-3" /> {t('finance.name')}
                </div>
                <p className="text-sm font-bold text-foreground/90">{party.name}</p>
              </div>
              {/* Mobile */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <Phone className="size-3" /> {t('finance.mobile')}
                </div>
                <p className="text-sm font-bold font-mono text-foreground/90">{party.mobile}</p>
              </div>
              {/* Address */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <MapPin className="size-3" /> {t('finance.address')}
                </div>
                <p className="text-sm font-medium text-foreground/80">{party.address}</p>
              </div>
              {/* Reference Person */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <Users className="size-3" /> {t('finance.reference')}
                </div>
                <p className="text-sm font-medium text-foreground/80">{party.referencePerson}</p>
              </div>
              {/* Start Date */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <CalendarDays className="size-3" /> {t('finance.startDate')}
                </div>
                <p className="text-sm font-medium text-foreground/80">{formatDateFull(party.startDate, locale)}</p>
              </div>
              {/* Vaddi % */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <Percent className="size-3" /> {t('finance.vaddiPct')}
                </div>
                <p className="text-sm font-bold text-[#C4652A]">{party.roiPct}%</p>
              </div>
              {/* Vaddi Type */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <Tag className="size-3" /> {t('finance.vaddiType')}
                </div>
                <div>{vaddiTypeBadge(party.vaddiType, t)}</div>
              </div>
              {/* Remarks */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <Info className="size-3" /> {t('common.remarks')}
                </div>
                <p className="text-sm font-medium text-foreground/80">{party.remarks || '—'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION A: AMOUNT ENTRIES (राशि प्रविष्टियाँ)
          ═══════════════════════════════════════════════════════════════════ */}
      <Card className="rounded-xl border border-amber-100/50 shadow-sm print:shadow-none print:border print:border-gray-300">
        <CardHeader className="pb-3 border-b border-amber-100/40 bg-gradient-to-r from-emerald-50/30 to-amber-50/20 print:bg-gray-50">
          <SectionHeader
            icon={Wallet}
            label={t('finance.amountEntries')}
            color={COLORS.accent}
            count={amountEntries.length}
          />
        </CardHeader>
        <CardContent className="pt-0 print:pt-0">
          {amountEntries.length === 0 ? (
            <EmptyState icon={Wallet} message={t('finance.noAmountEntries')} />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513] print:bg-gray-200 print:text-black">
                    <TableHead className="text-white font-semibold text-xs print:text-black">#</TableHead>
                    <TableHead className="text-white font-semibold text-xs print:text-black">{t('common.date')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right print:text-black">{t('common.amount')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs print:text-black">{t('finance.vaddiStartDate')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center print:text-black">{t('finance.vaddiPct')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs print:text-black">{t('common.paymentMode')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs print:text-black">{t('common.referenceNumber')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs print:text-black hidden lg:table-cell">{t('common.remarks')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {amountEntries.map((entry, idx) => (
                    <TableRow
                      key={entry.id}
                      className={`transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'} hover:bg-amber-50/40 print:hover:bg-transparent`}
                    >
                      <TableCell className="text-xs font-medium text-muted-foreground">
                        {idx + 1}
                      </TableCell>
                      <TableCell className="text-xs font-medium text-foreground/80">
                        {formatDate(entry.entryDate, locale)}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-sm font-bold font-mono tabular-nums text-[#3D2B1F]">
                          {formatINR(entry.amountGiven)}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs font-medium text-foreground/80">
                        {formatDate(entry.vaddiStartDate, locale)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-700 border-amber-200">
                          {entry.roiPct}%
                        </Badge>
                      </TableCell>
                      <TableCell>{paymentModeBadge(entry.paymentMode, t)}</TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">
                        {entry.referenceNumber || '—'}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[180px] truncate hidden lg:table-cell">
                        {entry.remarks || '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                  {/* Total row */}
                  <TableRow className="bg-gradient-to-r from-amber-50/60 to-orange-50/40 font-bold print:bg-gray-100">
                    <TableCell colSpan={2} className="text-xs font-bold text-[#3D2B1F]">
                      {t('common.total')}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-base font-extrabold font-mono tabular-nums text-[#C4652A]">
                        {formatINR(summary.totalAmountGiven)}
                      </span>
                    </TableCell>
                    <TableCell colSpan={5} />
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION B: VADDI ADDED (वड्डी जोडी गई)
          ═══════════════════════════════════════════════════════════════════ */}
      <Card className="rounded-xl border border-amber-100/50 shadow-sm print:shadow-none print:border print:border-gray-300">
        <CardHeader className="pb-3 border-b border-amber-100/40 bg-gradient-to-r from-amber-50/40 to-yellow-50/20 print:bg-gray-50">
          <SectionHeader
            icon={TrendingUp}
            label={t('finance.vaddiAdded')}
            color={COLORS.gold}
            count={vaddiAccruals.length}
          />
        </CardHeader>
        <CardContent className="pt-0 print:pt-0">
          {vaddiAccruals.length === 0 ? (
            <EmptyState icon={TrendingUp} message={t('finance.noVaddiAccrualRecords')} />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513] print:bg-gray-200 print:text-black">
                    <TableHead className="text-white font-semibold text-xs print:text-black">#</TableHead>
                    <TableHead className="text-white font-semibold text-xs print:text-black">{t('common.date')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right print:text-black">{t('finance.balance')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center print:text-black">{t('finance.vaddiPct')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right print:text-black">{t('finance.vaddi')} {t('common.amount')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center print:text-black">{t('common.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vaddiAccruals.map((acc, idx) => {
                    const statusStyle = (() => {
                      switch (acc.status) {
                        case 'Paid': return 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        case 'Partially Paid': return 'bg-amber-50 text-amber-700 border-amber-200'
                        default: return 'bg-sky-50 text-sky-700 border-sky-200'
                      }
                    })()
                    const StatusIcon = acc.status === 'Paid' ? CheckCircle2 : acc.status === 'Partially Paid' ? Clock : CircleDot

                    return (
                      <TableRow
                        key={acc.monthKey}
                        className={`transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'} hover:bg-amber-50/40 print:hover:bg-transparent`}
                      >
                        <TableCell className="text-xs font-medium text-muted-foreground">
                          {idx + 1}
                        </TableCell>
                        <TableCell className="text-xs font-semibold text-foreground/80">
                          {acc.month}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="text-sm font-bold font-mono tabular-nums text-[#3D2B1F]">
                            {formatINR(acc.balance)}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-700 border-amber-200">
                            {acc.roiPct.toFixed(2)}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="text-sm font-bold font-mono tabular-nums text-[#D4A03C]">
                            {formatINR(acc.vaddiAmount)}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className={`gap-1 text-[10px] font-medium px-2 py-0.5 ${statusStyle}`}>
                            <StatusIcon className="size-3" />
                            {acc.status === 'Paid' ? t('common.paid') :
                             acc.status === 'Partially Paid' ? t('finance.partiallyPaid') :
                             t('finance.accrued')}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  {/* Total row */}
                  <TableRow className="bg-gradient-to-r from-amber-50/60 to-yellow-50/40 font-bold print:bg-gray-100">
                    <TableCell colSpan={4} className="text-xs font-bold text-[#3D2B1F]">
                      {t('finance.totalVaddiAdded')}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-base font-extrabold font-mono tabular-nums text-[#D4A03C]">
                        {formatINR(summary.totalVaddiAdded)}
                      </span>
                    </TableCell>
                    <TableCell />
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION C: VADDI WITHDRAWALS (वड्डी निकासी)
          ═══════════════════════════════════════════════════════════════════ */}
      <Card className="rounded-xl border border-amber-100/50 shadow-sm print:shadow-none print:border print:border-gray-300">
        <CardHeader className="pb-3 border-b border-amber-100/40 bg-gradient-to-r from-sky-50/30 to-amber-50/20 print:bg-gray-50">
          <SectionHeader
            icon={CircleDollarSign}
            label={t('finance.vaddiWithdrawals')}
            color="#2563EB"
            count={vaddiWithdrawals.length}
          />
        </CardHeader>
        <CardContent className="pt-0 print:pt-0">
          {vaddiWithdrawals.length === 0 ? (
            <EmptyState icon={CircleDollarSign} message={t('finance.noVaddiWithdrawals')} />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513] print:bg-gray-200 print:text-black">
                    <TableHead className="text-white font-semibold text-xs print:text-black">#</TableHead>
                    <TableHead className="text-white font-semibold text-xs print:text-black">{t('common.date')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right print:text-black">{t('finance.vaddi')} {t('common.amount')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs print:text-black">{t('common.paymentMode')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs print:text-black">{t('common.remarks')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vaddiWithdrawals.map((vw, idx) => (
                    <TableRow
                      key={vw.id}
                      className={`transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'} hover:bg-amber-50/40 print:hover:bg-transparent`}
                    >
                      <TableCell className="text-xs font-medium text-muted-foreground">
                        {idx + 1}
                      </TableCell>
                      <TableCell className="text-xs font-medium text-foreground/80">
                        {formatDate(vw.withdrawalDate || vw.entryDate, locale)}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-sm font-bold font-mono tabular-nums text-sky-700">
                          {formatINR(vw.vaddiAmount)}
                        </span>
                      </TableCell>
                      <TableCell>{paymentModeBadge(vw.paymentMode, t)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[220px] truncate">
                        {vw.remarks || '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                  {/* Total row */}
                  <TableRow className="bg-gradient-to-r from-sky-50/60 to-amber-50/40 font-bold print:bg-gray-100">
                    <TableCell colSpan={2} className="text-xs font-bold text-[#3D2B1F]">
                      {t('finance.totalVaddiPaid')}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-base font-extrabold font-mono tabular-nums text-sky-700">
                        {formatINR(summary.totalVaddiPaid)}
                      </span>
                    </TableCell>
                    <TableCell colSpan={2} />
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION D: AMOUNT WITHDRAWALS (राशि निकासी)
          ═══════════════════════════════════════════════════════════════════ */}
      <Card className="rounded-xl border border-amber-100/50 shadow-sm print:shadow-none print:border print:border-gray-300">
        <CardHeader className="pb-3 border-b border-amber-100/40 bg-gradient-to-r from-red-50/30 to-amber-50/20 print:bg-gray-50">
          <SectionHeader
            icon={ArrowDownRight}
            label={t('finance.amountWithdrawals')}
            color="#DC2626"
            count={amountWithdrawals.length}
          />
        </CardHeader>
        <CardContent className="pt-0 print:pt-0">
          {amountWithdrawals.length === 0 ? (
            <EmptyState icon={ArrowDownRight} message={t('finance.noAmountWithdrawals')} />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513] print:bg-gray-200 print:text-black">
                    <TableHead className="text-white font-semibold text-xs print:text-black">#</TableHead>
                    <TableHead className="text-white font-semibold text-xs print:text-black">{t('common.date')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right print:text-black">{t('finance.amountWithdrawn')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right print:text-black">{t('finance.remainingBalance')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center print:text-black">{t('finance.vaddiType')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs print:text-black">{t('common.paymentMode')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs print:text-black hidden lg:table-cell">{t('common.notes')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {amountWithdrawals.map((aw, idx) => (
                    <TableRow
                      key={aw.id}
                      className={`transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'} hover:bg-amber-50/40 print:hover:bg-transparent`}
                    >
                      <TableCell className="text-xs font-medium text-muted-foreground">
                        {idx + 1}
                      </TableCell>
                      <TableCell className="text-xs font-medium text-foreground/80">
                        {formatDate(aw.withdrawalDate, locale)}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-sm font-bold font-mono tabular-nums text-red-700">
                          {formatINR(aw.withdrawalAmount)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-sm font-bold font-mono tabular-nums text-[#3D2B1F]">
                          {formatINR(aw.remainingBalance)}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        {withdrawalTypeBadge(aw.isFullSettlement, t)}
                      </TableCell>
                      <TableCell>{paymentModeBadge(aw.paymentMode, t)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate hidden lg:table-cell">
                        {aw.notes || '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                  {/* Total row */}
                  <TableRow className="bg-gradient-to-r from-red-50/40 to-amber-50/30 font-bold print:bg-gray-100">
                    <TableCell colSpan={2} className="text-xs font-bold text-[#3D2B1F]">
                      {t('finance.totalWithdrawn')}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-base font-extrabold font-mono tabular-nums text-red-700">
                        {formatINR(summary.totalAmountWithdrawn)}
                      </span>
                    </TableCell>
                    <TableCell colSpan={4} />
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION E: BALANCE SUMMARY (शेष सारांश)
          ═══════════════════════════════════════════════════════════════════ */}
      <Card className="rounded-xl border border-amber-100/50 shadow-sm overflow-hidden print:shadow-none print:border print:border-gray-300">
        <CardHeader className="pb-3 border-b border-amber-100/40 bg-gradient-to-r from-[#3D2B1F]/5 to-[#8B4513]/5 print:bg-gray-50">
          <SectionHeader
            icon={Scale}
            label={t('finance.balanceSummary')}
            color={COLORS.dark}
          />
        </CardHeader>
        <CardContent className="pt-4 print:pt-3">
          <div className="space-y-2 bg-gradient-to-br from-amber-50/30 to-orange-50/20 rounded-xl p-3 print:bg-gray-50">
            <SummaryRow
              label={t('finance.openingBalance')}
              value={formatINR(0)}
              icon={CircleDot}
              color="#6B7280"
            />
            <Separator className="bg-amber-200/40 print:bg-gray-300" />
            <SummaryRow
              label={t('finance.totalAmountGiven')}
              value={formatINR(summary.totalAmountGiven)}
              icon={ArrowUpRight}
              color={COLORS.accent}
            />
            <SummaryRow
              label={t('finance.totalVaddiAdded')}
              value={formatINR(summary.totalVaddiAdded)}
              icon={TrendingUp}
              color={COLORS.gold}
            />
            <Separator className="bg-amber-200/40 print:bg-gray-300" />
            <SummaryRow
              label={t('finance.totalVaddiPaid')}
              value={formatINR(summary.totalVaddiPaid)}
              icon={CheckCircle2}
              color="#2563EB"
            />
            <SummaryRow
              label={t('finance.amountWithdrawn')}
              value={formatINR(summary.totalAmountWithdrawn)}
              icon={ArrowDownRight}
              color="#DC2626"
            />
            <Separator className="bg-[#3D2B1F]/20 print:bg-gray-400" />
            <SummaryRow
              label={t('finance.closingBalance')}
              value={formatINR(summary.closingBalance)}
              icon={Wallet}
              color={COLORS.dark}
              isBold
              isLarge
            />
            {summary.pendingVaddi > 0 && (
              <SummaryRow
                label={t('finance.pendingVaddiBalance')}
                value={formatINR(summary.pendingVaddi)}
                icon={Clock}
                color="#D97706"
                isBold
              />
            )}
          </div>
        </CardContent>
      </Card>

      {/* ═══════════════════════════════════════════════════════════════════
          ACTION BUTTONS
          ═══════════════════════════════════════════════════════════════════ */}
      <Card className="rounded-xl border border-amber-100/50 shadow-sm print:hidden">
        <CardContent className="px-5 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-amber-900/70 mr-2">
              <Receipt className="size-4 text-amber-600" />
              {t('common.actions')}
            </span>
            <div className="h-5 w-px bg-amber-200/60 hidden sm:block" />
            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="outline"
                className="gap-2 rounded-xl border-amber-200/50 bg-gradient-to-r from-white to-amber-50/40 px-5 text-amber-900/80 shadow-sm transition-all duration-200 hover:border-amber-300 hover:from-amber-50 hover:to-amber-100/60 hover:text-amber-900 hover:shadow-md"
                onClick={handlePrint}
              >
                <Printer className="size-4" />
                {t('common.print')} {t('finance.statement')}
              </Button>
              <Button
                variant="outline"
                className="gap-2 rounded-xl border-red-200/50 bg-gradient-to-r from-white to-red-50/40 px-5 text-red-800/80 shadow-sm transition-all duration-200 hover:border-red-300 hover:from-red-50 hover:to-red-100/60 hover:text-red-900 hover:shadow-md"
                onClick={handlePdfExport}
              >
                <Download className="size-4" />
                PDF {t('common.export')}
              </Button>
              <Button
                variant="outline"
                className="gap-2 rounded-xl border-emerald-200/50 bg-gradient-to-r from-white to-emerald-50/40 px-5 text-emerald-800/80 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:from-emerald-50 hover:to-emerald-100/60 hover:text-emerald-900 hover:shadow-md"
                onClick={handleExcelExport}
              >
                <FileSpreadsheet className="size-4" />
                Excel {t('common.export')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ═══════════════════════════════════════════════════════════════════
          PRINT LAYOUT — Footer with signature lines
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="hidden print:block print:mt-8 print:pt-4 border-t-2 border-[#3D2B1F]/30">
        <div className="flex justify-between mt-12">
          <div className="text-center">
            <div className="border-t border-gray-400 w-48 pt-2">
              <p className="text-xs text-gray-600">{t('finance.partySignature')}</p>
            </div>
          </div>
          <div className="text-center">
            <div className="border-t border-gray-400 w-48 pt-2">
              <p className="text-xs text-gray-600">{t('finance.authorizedSignature')}</p>
            </div>
          </div>
        </div>
        <p className="text-center text-[10px] text-gray-400 mt-6">
          {t('finance.statementDisclaimer')} &mdash;
          {t('app.companyName')}, {t('app.address')}
        </p>
      </div>
    </div>
  )
}
