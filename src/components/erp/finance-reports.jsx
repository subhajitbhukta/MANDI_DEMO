import { useState, useMemo } from 'react'
import {
  Users, TrendingUp, Calendar, ArrowDownRight, Wallet, UserX,
  Printer, Download, FileSpreadsheet, Search, Filter, ChevronDown,
  ChevronUp, X, CircleDollarSign, BookOpen,
} from 'lucide-react'
import {
  Card, CardContent, CardHeader, CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader,
  TableRow, TableFooter,
} from '@/components/ui/table'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Collapsible, CollapsibleTrigger, CollapsibleContent,
} from '@/components/ui/collapsible'
import { Separator } from '@/components/ui/separator'
import {
  financeParties, financeAmountEntries, financeVaddiWithdrawals,
  financeAmountWithdrawals, financeMonthlyTrend, financeVaddiTrend,
} from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'
import { useTranslation } from '@/lib/i18n/use-translation'

// ── Constants ──────────────────────────────────────────────
const formatINR = (n) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })
const formatDate = (d, locale = 'en-IN') => {
  if (!d) return '—'
  const dt = new Date(d)
  return dt.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' })
}

const REPORT_TYPES = [
  {
    id: 'party-wise',
    labelKey: 'finance.partyWiseReport',
    icon: Users,
    gradient: 'from-amber-100 to-amber-50',
    iconBg: 'bg-gradient-to-br from-[#C4652A] to-[#D4A03C]',
    border: 'border-amber-200/60',
    activeBorder: 'border-[#C4652A]',
  },
  {
    id: 'pending-vaddi',
    labelKey: 'finance.pendingVaddiReport',
    icon: TrendingUp,
    gradient: 'from-orange-100 to-orange-50',
    iconBg: 'bg-gradient-to-br from-[#8B4513] to-[#C4652A]',
    border: 'border-orange-200/60',
    activeBorder: 'border-[#8B4513]',
  },
  {
    id: 'monthly-vaddi',
    labelKey: 'finance.monthlyVaddiReport',
    icon: Calendar,
    gradient: 'from-emerald-100 to-emerald-50',
    iconBg: 'bg-gradient-to-br from-[#6B8E23] to-[#8B4513]',
    border: 'border-emerald-200/60',
    activeBorder: 'border-[#6B8E23]',
  },
  {
    id: 'withdrawal',
    labelKey: 'finance.withdrawalReport',
    icon: ArrowDownRight,
    gradient: 'from-yellow-100 to-yellow-50',
    iconBg: 'bg-gradient-to-br from-[#D4A03C] to-[#CD853F]',
    border: 'border-yellow-200/60',
    activeBorder: 'border-[#D4A03C]',
  },
  {
    id: 'active-balance',
    labelKey: 'finance.activeBalanceReport',
    icon: Wallet,
    gradient: 'from-lime-100 to-lime-50',
    iconBg: 'bg-gradient-to-br from-[#6B8E23] to-[#CD853F]',
    border: 'border-lime-200/60',
    activeBorder: 'border-[#6B8E23]',
  },
  {
    id: 'closed-party',
    labelKey: 'finance.closedPartyReport',
    icon: UserX,
    gradient: 'from-stone-100 to-stone-50',
    iconBg: 'bg-gradient-to-br from-[#8B4513] to-[#3D2B1F]',
    border: 'border-stone-200/60',
    activeBorder: 'border-[#3D2B1F]',
  },
]

// ── Helper: months between two dates ──────────────────────
function monthsBetween(startStr, endStr) {
  const start = new Date(startStr)
  const end = endStr ? new Date(endStr) : new Date()
  let months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
  if (months < 0) months = 0
  return months
}

// ── Compute party-wise aggregates ─────────────────────────
function computePartyWiseData() {
  const partyMap = {}

  financeParties.forEach((p) => {
    partyMap[p.id] = {
      partyId: p.id,
      partyName: p.name,
      totalGiven: 0,
      totalWithdrawn: 0,
      balance: 0,
      vaddiEarned: 0,
      vaddiPaid: 0,
      pendingVaddi: 0,
      roiPct: p.roiPct,
      vaddiType: p.vaddiType,
      startDate: p.startDate,
      active: p.active,
    }
  })

  // Total Given per party
  financeAmountEntries.forEach((e) => {
    if (partyMap[e.partyId]) {
      partyMap[e.partyId].totalGiven += e.amountGiven
    }
  })

  // Total Withdrawn per party (from amount withdrawals)
  financeAmountWithdrawals.forEach((w) => {
    if (partyMap[w.partyId]) {
      partyMap[w.partyId].totalWithdrawn += w.withdrawalAmount
    }
  })

  // Calculate balance
  Object.values(partyMap).forEach((p) => {
    p.balance = p.totalGiven - p.totalWithdrawn
  })

  // Vaddi Paid (from vaddi withdrawals)
  financeVaddiWithdrawals.forEach((w) => {
    if (partyMap[w.partyId]) {
      partyMap[w.partyId].vaddiPaid += w.vaddiAmount
    }
  })

  // Estimate Vaddi Earned based on each entry's amount, ROI, and months
  financeAmountEntries.forEach((e) => {
    if (partyMap[e.partyId]) {
      const months = monthsBetween(e.vaddiStartDate)
      const monthlyVaddi = (e.amountGiven * e.roiPct) / 100
      const earned = monthlyVaddi * months
      partyMap[e.partyId].vaddiEarned += earned
    }
  })

  // Pending Vaddi
  Object.values(partyMap).forEach((p) => {
    p.pendingVaddi = Math.max(0, p.vaddiEarned - p.vaddiPaid)
  })

  return Object.values(partyMap)
}

// ── Compute pending vaddi data ────────────────────────────
function computePendingVaddiData() {
  const partyData = computePartyWiseData()
  return partyData
    .filter((p) => p.active && p.pendingVaddi > 0)
    .map((p) => {
      const monthlyVaddi = (p.balance * p.roiPct) / 100
      // Find earliest vaddi start date for this party
      const entries = financeAmountEntries.filter((e) => e.partyId === p.partyId)
      const earliestStart = entries.reduce((min, e) => {
        return (!min || e.vaddiStartDate < min) ? e.vaddiStartDate : min
      }, null)
      const monthsPending = earliestStart ? monthsBetween(earliestStart) : 0
      return {
        partyId: p.partyId,
        partyName: p.partyName,
        balance: p.balance,
        roiPct: p.roiPct,
        monthlyVaddi: Math.round(monthlyVaddi),
        monthsPending,
        totalPending: Math.round(monthlyVaddi * monthsPending),
      }
    })
}

// ── Compute monthly vaddi data ────────────────────────────
function computeMonthlyVaddiData() {
  // Combine monthly trend + vaddi trend
  return financeMonthlyTrend.map((m, i) => ({
    month: m.month,
    opening: i > 0 ? financeMonthlyTrend[i - 1].financeAmount : 0,
    newAmounts: i > 0 ? m.financeAmount - financeMonthlyTrend[i - 1].financeAmount + m.withdrawals : m.financeAmount,
    vaddiAccrued: financeVaddiTrend[i] ? financeVaddiTrend[i].vaddiEarned : 0,
    vaddiPaid: m.vaddiPaid,
    closing: m.financeAmount,
    withdrawals: m.withdrawals,
  }))
}

// ── Compute withdrawal data ───────────────────────────────
function computeWithdrawalData() {
  const vaddiRows = financeVaddiWithdrawals.map((w) => ({
    date: w.withdrawalDate || w.entryDate,
    partyName: w.partyName,
    partyId: w.partyId,
    amount: w.vaddiAmount,
    typeKey: 'finance.vaddiWithdrawal',
    paymentMode: w.paymentMode,
    remainingBalance: '—',
  }))

  const amountRows = financeAmountWithdrawals.map((w) => ({
    date: w.withdrawalDate,
    partyName: w.partyName,
    partyId: w.partyId,
    amount: w.withdrawalAmount,
    typeKey: w.isFullSettlement ? 'finance.fullWithdrawal' : 'finance.partialWithdrawalLabel',
    paymentMode: w.paymentMode,
    remainingBalance: w.remainingBalance,
  }))

  return [...vaddiRows, ...amountRows].sort((a, b) => new Date(b.date) - new Date(a.date))
}

// ── Compute active balance data ───────────────────────────
function computeActiveBalanceData() {
  const partyData = computePartyWiseData()
  return partyData
    .filter((p) => p.active && p.balance > 0)
    .map((p) => ({
      partyId: p.partyId,
      partyName: p.partyName,
      balance: p.balance,
      roiPct: p.roiPct,
      monthlyVaddi: Math.round((p.balance * p.roiPct) / 100),
      startDate: p.startDate,
      vaddiType: p.vaddiType,
      statusKey: p.pendingVaddi > 0 ? 'finance.vaddiDue' : 'finance.running',
    }))
}

// ── Compute closed party data ─────────────────────────────
function computeClosedPartyData() {
  const partyData = computePartyWiseData()
  return partyData
    .filter((p) => !p.active)
    .map((p) => {
      const fullSettlement = financeAmountWithdrawals.find(
        (w) => w.partyId === p.partyId && w.isFullSettlement
      )
      return {
        partyId: p.partyId,
        partyName: p.partyName,
        originalAmount: p.totalGiven,
        finalSettlement: fullSettlement ? fullSettlement.withdrawalAmount : p.totalWithdrawn,
        totalVaddi: p.vaddiPaid,
        closeDate: fullSettlement ? fullSettlement.withdrawalDate : '—',
        totalVaddiEarned: Math.round(p.vaddiEarned),
      }
    })
}

// ── Summary row helper ────────────────────────────────────
function SummaryRow({ columns }) {
  return (
    <TableRow className="border-t-2 border-[#8B4513]/30 bg-gradient-to-r from-amber-50/80 to-orange-50/50 font-bold hover:bg-amber-50/80">
      {columns.map((col, i) => (
        <TableCell key={i} className={col.className || ''}>
          {col.value}
        </TableCell>
      ))}
    </TableRow>
  )
}

// ── Gradient Table Header ─────────────────────────────────
function GradientTableHeader({ children }) {
  return (
    <TableHeader>
      <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513] border-0">
        {children}
      </TableRow>
    </TableHeader>
  )
}

function GradientTableHead({ children, className = '' }) {
  return (
    <TableHead className={`text-white font-semibold ${className}`}>
      {children}
    </TableHead>
  )
}

// ══════════════════════════════════════════════════════════
// MAIN COMPONENT: Finance Reports
// ══════════════════════════════════════════════════════════
export default function FinanceReports() {
  const { searchQuery, setSearchQuery, language } = useAppStore()
  const t = useTranslation()
  const localeMap = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN' }
  const locale = localeMap[language] || 'en-IN'

  const [selectedReport, setSelectedReport] = useState('party-wise')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [partyFilter, setPartyFilter] = useState('all')
  const [localSearch, setLocalSearch] = useState('')

  // ── Computed report data ────────────────────────────────
  const partyWiseData = useMemo(() => computePartyWiseData(), [])
  const pendingVaddiData = useMemo(() => computePendingVaddiData(), [])
  const monthlyVaddiData = useMemo(() => computeMonthlyVaddiData(), [])
  const withdrawalData = useMemo(() => computeWithdrawalData(), [])
  const activeBalanceData = useMemo(() => computeActiveBalanceData(), [])
  const closedPartyData = useMemo(() => computeClosedPartyData(), [])

  // ── Filter logic ────────────────────────────────────────
  const filteredData = useMemo(() => {
    let data = []
    switch (selectedReport) {
      case 'party-wise': data = partyWiseData; break
      case 'pending-vaddi': data = pendingVaddiData; break
      case 'monthly-vaddi': data = monthlyVaddiData; break
      case 'withdrawal': data = withdrawalData; break
      case 'active-balance': data = activeBalanceData; break
      case 'closed-party': data = closedPartyData; break
      default: data = partyWiseData
    }

    // Search filter
    const search = localSearch || searchQuery || ''
    if (search.trim()) {
      const q = search.toLowerCase()
      data = data.filter((row) =>
        (row.partyName && row.partyName.toLowerCase().includes(q))
      )
    }

    // Party filter
    if (partyFilter !== 'all') {
      data = data.filter((row) => row.partyId === partyFilter || row.partyId === partyFilter)
    }

    // Date filter (for tables that have date fields)
    if (dateFrom || dateTo) {
      if (selectedReport === 'withdrawal') {
        data = data.filter((row) => {
          if (!row.date || row.date === '—') return true
          const d = new Date(row.date)
          const from = dateFrom ? new Date(dateFrom) : null
          const to = dateTo ? new Date(dateTo) : null
          if (from && d < from) return false
          if (to && d > to) return false
          return true
        })
      }
    }

    return data
  }, [selectedReport, partyWiseData, pendingVaddiData, monthlyVaddiData, withdrawalData, activeBalanceData, closedPartyData, localSearch, searchQuery, partyFilter, dateFrom, dateTo])

  // ── Clear filters ───────────────────────────────────────
  const clearFilters = () => {
    setDateFrom('')
    setDateTo('')
    setPartyFilter('all')
    setLocalSearch('')
    setSearchQuery('')
  }

  // ── Export handlers ─────────────────────────────────────
  const handlePrint = () => {
    window.print()
  }

  const handleExportPDF = () => {
    const reportTitle = REPORT_TYPES.find((r) => r.id === selectedReport)
    const printableContent = document.getElementById('report-table-area')
    if (!printableContent) return

    const printWindow = window.open('', '_blank')
    printWindow.document.write(`
      <html>
        <head>
          <title>${t(activeReport?.labelKey || 'finance.reports')} — ${t('app.title')}</title>
          <style>
            body { font-family: Arial, 'Noto Sans Devanagari', sans-serif; padding: 20px; color: #3D2B1F; }
            h1 { font-size: 20px; margin-bottom: 5px; }
            h2 { font-size: 14px; color: #8B4513; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th { background: #3D2B1F; color: white; padding: 8px; text-align: left; }
            td { padding: 6px 8px; border-bottom: 1px solid #e5e0d5; }
            tr:nth-child(even) { background: #fdf8f0; }
            .summary { background: #f5e6d3; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>${t('app.title')} — ${t(activeReport?.labelKey || 'finance.reports')}</h1>
          <h2>${t(activeReport?.labelKey || 'finance.reports')} | ${t('challan.generatedOn')}: ${new Date().toLocaleDateString()}</h2>
          ${printableContent.innerHTML}
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.print()
  }

  const handleExportExcel = () => {
    const reportTitle = REPORT_TYPES.find((r) => r.id === selectedReport)
    let csvContent = ''

    // Build CSV based on report type
    if (selectedReport === 'party-wise') {
      csvContent = `${t('finance.partyName')},${t('finance.totalGiven')},${t('finance.totalWithdrawn')},${t('finance.balance')},${t('finance.vaddiEarned')},${t('finance.vaddiPaid')},${t('finance.pendingVaddi')}\n`
      filteredData.forEach((r) => {
        csvContent += `"${r.partyName}",${r.totalGiven},${r.totalWithdrawn},${r.balance},${Math.round(r.vaddiEarned)},${r.vaddiPaid},${Math.round(r.pendingVaddi)}\n`
      })
    } else if (selectedReport === 'pending-vaddi') {
      csvContent = `${t('finance.partyName')},${t('finance.balance')},${t('finance.roiPct')},${t('finance.monthlyVaddi')},${t('finance.monthsPending')},${t('finance.totalPending')}\n`
      filteredData.forEach((r) => {
        csvContent += `"${r.partyName}",${r.balance},${r.roiPct},${r.monthlyVaddi},${r.monthsPending},${r.totalPending}\n`
      })
    } else if (selectedReport === 'monthly-vaddi') {
      csvContent = `${t('common.date')},${t('finance.opening')},${t('finance.newAmounts')},${t('finance.vaddiAccrued')},${t('finance.totalVaddiPaid')},${t('finance.closing')}\n`
      filteredData.forEach((r) => {
        csvContent += `"${r.month}",${r.opening},${r.newAmounts},${r.vaddiAccrued},${r.vaddiPaid},${r.closing}\n`
      })
    } else if (selectedReport === 'withdrawal') {
      csvContent = `${t('common.date')},${t('finance.partyName')},${t('common.amount')},${t('finance.type')},${t('finance.paymentMode')},${t('finance.remainingBalance')}\n`
      filteredData.forEach((r) => {
        csvContent += `"${formatDate(r.date, locale)}","${r.partyName}",${r.amount},"${t(r.typeKey)}","${r.paymentMode}",${typeof r.remainingBalance === 'number' ? r.remainingBalance : r.remainingBalance}\n`
      })
    } else if (selectedReport === 'active-balance') {
      csvContent = `${t('finance.partyName')},${t('finance.balance')},${t('finance.roiPct')},${t('finance.monthlyVaddi')},${t('finance.startDate')},${t('common.status')}\n`
      filteredData.forEach((r) => {
        csvContent += `"${r.partyName}",${r.balance},${r.roiPct},${r.monthlyVaddi},"${formatDate(r.startDate, locale)}","${t(r.statusKey)}"\n`
      })
    } else if (selectedReport === 'closed-party') {
      csvContent = `${t('finance.partyName')},${t('finance.originalAmount')},${t('finance.finalSettlement')},${t('finance.totalVaddi')},${t('finance.closeDate')}\n`
      filteredData.forEach((r) => {
        csvContent += `"${r.partyName}",${r.originalAmount},${r.finalSettlement},${r.totalVaddi},"${formatDate(r.closeDate, locale)}"\n`
      })
    }

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${reportTitle?.id || 'report'}_${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  // ── Active report config ────────────────────────────────
  const activeReport = REPORT_TYPES.find((r) => r.id === selectedReport)

  // ══════════════════════════════════════════════════════════
  // RENDER
  // ══════════════════════════════════════════════════════════
  return (
    <div className="space-y-6">
      {/* ══════════════════════════════════════════════════════
          PAGE HEADER
          ══════════════════════════════════════════════════════ */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            {t('finance.reports')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('app.companyName')} — {t('finance.financeReportSystem')}
          </p>
        </div>
        <Badge
          variant="outline"
          className="w-fit gap-2 border-amber-200/60 bg-gradient-to-r from-amber-50 to-white px-3 py-1.5 text-xs font-medium text-amber-800 shadow-sm"
        >
          <BookOpen className="size-3.5" />
          {t(activeReport?.labelKey)}
        </Badge>
      </div>

      {/* ══════════════════════════════════════════════════════
          REPORT TYPE SELECTOR — 6 Cards in Grid
          ══════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {REPORT_TYPES.map((rt) => {
          const Icon = rt.icon
          const isActive = selectedReport === rt.id
          return (
            <button
              key={rt.id}
              onClick={() => setSelectedReport(rt.id)}
              className={`group relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-center transition-all duration-200 ${
                isActive
                  ? `${rt.activeBorder} bg-gradient-to-br ${rt.gradient} shadow-lg scale-[1.02]`
                  : `${rt.border} bg-white hover:border-[#C4652A]/40 hover:shadow-md hover:scale-[1.01]`
              }`}
            >
              <div className={`flex size-10 items-center justify-center rounded-xl shadow-sm transition-shadow duration-200 group-hover:shadow-md ${rt.iconBg}`}>
                <Icon className="size-5 text-white" />
              </div>
              <div>
                <p className={`text-[11px] font-semibold leading-tight ${isActive ? 'text-amber-900' : 'text-foreground/70'}`}>
                  {t(rt.labelKey)}
                </p>
                <p className={`text-[10px] leading-tight ${isActive ? 'text-amber-700' : 'text-muted-foreground'}`}>
                  {rt.labelKey.split('.').pop()}
                </p>
              </div>
              {isActive && (
                <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-[#C4652A] shadow-sm">
                  <span className="text-[8px] font-bold text-white">✓</span>
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* ══════════════════════════════════════════════════════
          FILTERS SECTION — Collapsible
          ══════════════════════════════════════════════════════ */}
      <Card className="rounded-xl border border-amber-100/50 shadow-sm">
        <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen}>
          <CollapsibleTrigger asChild>
            <button className="flex w-full items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-amber-50/40">
              <div className="flex items-center gap-2">
                <Filter className="size-4 text-[#8B4513]" />
                <span className="text-sm font-semibold text-foreground/80">
                  {t('finance.filters')}
                </span>
                {(dateFrom || dateTo || partyFilter !== 'all' || localSearch) && (
                  <Badge variant="secondary" className="border-amber-200/40 bg-amber-50 text-amber-800 text-[10px] px-1.5">
                    {t('common.active')}
                  </Badge>
                )}
              </div>
              {filtersOpen ? (
                <ChevronUp className="size-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="size-4 text-muted-foreground" />
              )}
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="border-t border-amber-100/50 px-5 py-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {/* Date From */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    {t('finance.fromDate')}
                  </Label>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>
                {/* Date To */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    {t('finance.toDate')}
                  </Label>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>
                {/* Party Filter */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    {t('finance.partyName')}
                  </Label>
                  <Select value={partyFilter} onValueChange={setPartyFilter}>
                    <SelectTrigger className="h-9 w-full text-sm">
                      <SelectValue placeholder={t('common.allParties')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('common.allParties')}</SelectItem>
                      {financeParties.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {/* Search */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    {t('common.search')}
                  </Label>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder={t('finance.searchParty')}
                      value={localSearch}
                      onChange={(e) => setLocalSearch(e.target.value)}
                      className="h-9 pl-8 text-sm"
                    />
                  </div>
                </div>
                {/* Buttons */}
                <div className="flex items-end gap-2">
                  <Button
                    size="sm"
                    className="flex-1 bg-gradient-to-r from-[#C4652A] to-[#8B4513] text-white shadow-sm hover:from-[#B5581F] hover:to-[#7A3B10]"
                    onClick={() => setFiltersOpen(false)}
                  >
                    {t('common.apply')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 border-amber-200/50 text-amber-800 hover:bg-amber-50"
                    onClick={clearFilters}
                  >
                    <X className="size-3.5" />
                    {t('common.clear')}
                  </Button>
                </div>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* ══════════════════════════════════════════════════════
          ACTION BUTTONS
          ══════════════════════════════════════════════════════ */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="gap-2 rounded-lg border-amber-200/50 bg-gradient-to-r from-white to-amber-50/40 text-amber-900/80 shadow-sm hover:border-amber-300 hover:from-amber-50 hover:to-amber-100/60"
          onClick={handlePrint}
        >
          <Printer className="size-3.5" />
          {t('common.print')}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 rounded-lg border-amber-200/50 bg-gradient-to-r from-white to-amber-50/40 text-amber-900/80 shadow-sm hover:border-amber-300 hover:from-amber-50 hover:to-amber-100/60"
          onClick={handleExportPDF}
        >
          <Download className="size-3.5" />
          {t('common.pdfExport')}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 rounded-lg border-amber-200/50 bg-gradient-to-r from-white to-amber-50/40 text-amber-900/80 shadow-sm hover:border-amber-300 hover:from-amber-50 hover:to-amber-100/60"
          onClick={handleExportExcel}
        >
          <FileSpreadsheet className="size-3.5" />
          {t('common.excelExport')}
        </Button>

        <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
          <CircleDollarSign className="size-3.5 text-[#D4A03C]" />
          <span>
            {filteredData.length} {t('common.records')}
          </span>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          REPORT DISPLAY AREA
          ══════════════════════════════════════════════════════ */}
      <Card className="rounded-xl border border-amber-100/50 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <span
              className="size-3 rounded-full"
              style={{ backgroundColor: selectedReport === 'party-wise' ? '#C4652A' : selectedReport === 'pending-vaddi' ? '#8B4513' : selectedReport === 'monthly-vaddi' ? '#6B8E23' : selectedReport === 'withdrawal' ? '#D4A03C' : selectedReport === 'active-balance' ? '#6B8E23' : '#3D2B1F' }}
            />
            {t(activeReport?.labelKey)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div id="report-table-area" className="max-h-[520px] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-amber-50/50 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-amber-300/60">
            {/* ─── A. Party-wise Report ─────────────────── */}
            {selectedReport === 'party-wise' && (
              <Table>
                <GradientTableHeader>
                  <GradientTableHead>{t('finance.partyName')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.totalGiven')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.totalWithdrawn')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.balance')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.vaddiEarned')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.vaddiPaid')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.pendingVaddi')}</GradientTableHead>
                </GradientTableHeader>
                <TableBody>
                  {filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                        {t('common.noData')}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredData.map((row) => (
                      <TableRow key={row.partyId} className="border-amber-50/40 hover:bg-amber-50/40 transition-colors">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#C4652A]/10 to-[#D4A03C]/10 text-xs font-bold text-[#8B4513]">
                              {row.partyName.charAt(0)}
                            </span>
                            <div>
                              <p className="font-semibold text-foreground/90">{row.partyName}</p>
                              <p className="text-[10px] text-muted-foreground">
                                {row.vaddiType} • {row.roiPct}%
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums text-foreground/80">
                          {formatINR(row.totalGiven)}
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums text-red-600/80">
                          {formatINR(row.totalWithdrawn)}
                        </TableCell>
                        <TableCell className="text-right font-bold tabular-nums text-[#8B4513]">
                          {formatINR(row.balance)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-emerald-700/80">
                          {formatINR(Math.round(row.vaddiEarned))}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-foreground/70">
                          {formatINR(row.vaddiPaid)}
                        </TableCell>
                        <TableCell className="text-right font-bold tabular-nums">
                          <span className={row.pendingVaddi > 0 ? 'text-red-600' : 'text-emerald-600'}>
                            {formatINR(Math.round(row.pendingVaddi))}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
                {filteredData.length > 0 && (
                  <TableFooter>
                    <SummaryRow columns={[
                      { value: t('common.grandTotal') },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.totalGiven, 0)), className: 'text-right tabular-nums' },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.totalWithdrawn, 0)), className: 'text-right tabular-nums text-red-600/80' },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.balance, 0)), className: 'text-right tabular-nums text-[#8B4513]' },
                      { value: formatINR(Math.round(filteredData.reduce((s, r) => s + r.vaddiEarned, 0))), className: 'text-right tabular-nums text-emerald-700/80' },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.vaddiPaid, 0)), className: 'text-right tabular-nums' },
                      { value: formatINR(Math.round(filteredData.reduce((s, r) => s + r.pendingVaddi, 0))), className: 'text-right tabular-nums' },
                    ]} />
                  </TableFooter>
                )}
              </Table>
            )}

            {/* ─── B. Pending Vaddi Report ─────────────────── */}
            {selectedReport === 'pending-vaddi' && (
              <Table>
                <GradientTableHeader>
                  <GradientTableHead>{t('finance.partyName')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.balance')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.roiPct')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.monthlyVaddi')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.monthsPending')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.totalPending')}</GradientTableHead>
                </GradientTableHeader>
                <TableBody>
                  {filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                        {t('finance.noPendingVaddi')}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredData.map((row) => (
                      <TableRow key={row.partyId} className="border-amber-50/40 hover:bg-amber-50/40 transition-colors">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#8B4513]/10 to-[#C4652A]/10 text-xs font-bold text-[#8B4513]">
                              {row.partyName.charAt(0)}
                            </span>
                            <span className="font-semibold text-foreground/90">{row.partyName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-bold tabular-nums text-[#8B4513]">
                          {formatINR(row.balance)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          <Badge variant="secondary" className="border-orange-200/40 bg-orange-50 text-orange-800 text-[11px]">
                            {row.roiPct}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums text-foreground/80">
                          {formatINR(row.monthlyVaddi)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          <Badge variant="secondary" className="border-amber-200/40 bg-amber-50 text-amber-800 text-[11px]">
                            {row.monthsPending} {t('finance.months')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-bold tabular-nums text-red-600">
                          {formatINR(row.totalPending)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
                {filteredData.length > 0 && (
                  <TableFooter>
                    <SummaryRow columns={[
                      { value: t('common.grandTotal') },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.balance, 0)), className: 'text-right tabular-nums text-[#8B4513]' },
                      { value: '—', className: 'text-right' },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.monthlyVaddi, 0)), className: 'text-right tabular-nums' },
                      { value: '—', className: 'text-right' },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.totalPending, 0)), className: 'text-right tabular-nums text-red-600' },
                    ]} />
                  </TableFooter>
                )}
              </Table>
            )}

            {/* ─── C. Monthly Vaddi Report ─────────────────── */}
            {selectedReport === 'monthly-vaddi' && (
              <Table>
                <GradientTableHeader>
                  <GradientTableHead>{t('common.date')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.opening')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.newAmounts')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.vaddiAccrued')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.totalVaddiPaid')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.closing')}</GradientTableHead>
                </GradientTableHeader>
                <TableBody>
                  {filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                        {t('common.noData')}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredData.map((row, idx) => (
                      <TableRow key={row.month} className="border-amber-50/40 hover:bg-amber-50/40 transition-colors">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#6B8E23]/10 to-[#8B4513]/10 text-xs font-bold text-[#6B8E23]">
                              {row.month.charAt(0)}
                            </span>
                            <span className="font-semibold text-foreground/90">{row.month}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-foreground/70">
                          {row.opening > 0 ? formatINR(row.opening) : '—'}
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums text-emerald-700/80">
                          {row.newAmounts > 0 ? formatINR(row.newAmounts) : '—'}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-[#D4A03C]">
                          {formatINR(row.vaddiAccrued)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-foreground/70">
                          {formatINR(row.vaddiPaid)}
                        </TableCell>
                        <TableCell className="text-right font-bold tabular-nums text-[#8B4513]">
                          {formatINR(row.closing)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
                {filteredData.length > 0 && (
                  <TableFooter>
                    <SummaryRow columns={[
                      { value: t('common.grandTotal') },
                      { value: formatINR(filteredData[0]?.opening || 0), className: 'text-right tabular-nums' },
                      { value: formatINR(filteredData.reduce((s, r) => s + (r.newAmounts > 0 ? r.newAmounts : 0), 0)), className: 'text-right tabular-nums' },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.vaddiAccrued, 0)), className: 'text-right tabular-nums' },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.vaddiPaid, 0)), className: 'text-right tabular-nums' },
                      { value: formatINR(filteredData[filteredData.length - 1]?.closing || 0), className: 'text-right tabular-nums text-[#8B4513]' },
                    ]} />
                  </TableFooter>
                )}
              </Table>
            )}

            {/* ─── D. Withdrawal Report ─────────────────── */}
            {selectedReport === 'withdrawal' && (
              <Table>
                <GradientTableHeader>
                  <GradientTableHead>{t('common.date')}</GradientTableHead>
                  <GradientTableHead>{t('finance.partyName')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('common.amount')}</GradientTableHead>
                  <GradientTableHead>{t('finance.type')}</GradientTableHead>
                  <GradientTableHead>{t('common.paymentMode')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.remainingBalance')}</GradientTableHead>
                </GradientTableHeader>
                <TableBody>
                  {filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                        {t('finance.noWithdrawalsFound')}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredData.map((row, idx) => (
                      <TableRow key={`${row.date}-${row.partyId}-${idx}`} className="border-amber-50/40 hover:bg-amber-50/40 transition-colors">
                        <TableCell className="tabular-nums text-foreground/80">
                          {formatDate(row.date, locale)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#D4A03C]/10 to-[#CD853F]/10 text-xs font-bold text-[#D4A03C]">
                              {row.partyName.charAt(0)}
                            </span>
                            <span className="font-semibold text-foreground/90">{row.partyName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-bold tabular-nums text-red-600/80">
                          {formatINR(row.amount)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={`text-[10px] ${
                              row.typeKey === 'finance.fullWithdrawal'
                                ? 'border-red-200/40 bg-red-50 text-red-800'
                                : row.typeKey === 'finance.vaddiWithdrawal'
                                ? 'border-amber-200/40 bg-amber-50 text-amber-800'
                                : 'border-orange-200/40 bg-orange-50 text-orange-800'
                            }`}
                          >
                            {t(row.typeKey)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px] border-amber-200/40 text-amber-800">
                            {row.paymentMode}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-[#8B4513]">
                          {typeof row.remainingBalance === 'number'
                            ? formatINR(row.remainingBalance)
                            : row.remainingBalance}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
                {filteredData.length > 0 && (
                  <TableFooter>
                    <SummaryRow columns={[
                      { value: t('common.grandTotal') },
                      { value: '' },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.amount, 0)), className: 'text-right tabular-nums text-red-600/80' },
                      { value: '' },
                      { value: '' },
                      { value: '—', className: 'text-right' },
                    ]} />
                  </TableFooter>
                )}
              </Table>
            )}

            {/* ─── E. Active Balance Report ─────────────────── */}
            {selectedReport === 'active-balance' && (
              <Table>
                <GradientTableHeader>
                    <GradientTableHead>{t('finance.partyLabel')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.balanceLabel')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.vaddiPct')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.monthlyVaddi')}</GradientTableHead>
                  <GradientTableHead>{t('finance.startDate')}</GradientTableHead>
                  <GradientTableHead>{t('common.status')}</GradientTableHead>
                </GradientTableHeader>
                <TableBody>
                  {filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                        {t('finance.noActiveBalances')}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredData.map((row) => (
                      <TableRow key={row.partyId} className="border-amber-50/40 hover:bg-amber-50/40 transition-colors">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#6B8E23]/10 to-[#CD853F]/10 text-xs font-bold text-[#6B8E23]">
                              {row.partyName.charAt(0)}
                            </span>
                            <div>
                              <p className="font-semibold text-foreground/90">{row.partyName}</p>
                              <p className="text-[10px] text-muted-foreground">{row.vaddiType}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-bold tabular-nums text-[#8B4513]">
                          {formatINR(row.balance)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          <Badge variant="secondary" className="border-lime-200/40 bg-lime-50 text-lime-800 text-[11px]">
                            {row.roiPct}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums text-emerald-700/80">
                          {formatINR(row.monthlyVaddi)}
                        </TableCell>
                        <TableCell className="tabular-nums text-foreground/70">
                          {formatDate(row.startDate, locale)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={`text-[10px] ${
                              row.statusKey === 'finance.vaddiDue'
                                ? 'border-amber-200/40 bg-amber-50 text-amber-800'
                                : 'border-emerald-200/40 bg-emerald-50 text-emerald-800'
                            }`}
                          >
                            {t(row.statusKey)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
                {filteredData.length > 0 && (
                  <TableFooter>
                    <SummaryRow columns={[
                      { value: t('common.grandTotal') },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.balance, 0)), className: 'text-right tabular-nums text-[#8B4513]' },
                      { value: '—', className: 'text-right' },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.monthlyVaddi, 0)), className: 'text-right tabular-nums' },
                      { value: '' },
                      { value: `${filteredData.length} ${t('finance.parties')}`, className: 'text-[#8B4513]' },
                    ]} />
                  </TableFooter>
                )}
              </Table>
            )}

            {/* ─── F. Closed Party Report ─────────────────── */}
            {selectedReport === 'closed-party' && (
              <Table>
                <GradientTableHeader>
                  <GradientTableHead>{t('finance.partyLabel')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.originalAmount')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.finalSettlement')}</GradientTableHead>
                  <GradientTableHead className="text-right">{t('finance.totalVaddi')}</GradientTableHead>
                  <GradientTableHead>{t('finance.closeDate')}</GradientTableHead>
                </GradientTableHeader>
                <TableBody>
                  {filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        {t('finance.noClosedParties')}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredData.map((row) => (
                      <TableRow key={row.partyId} className="border-amber-50/40 hover:bg-amber-50/40 transition-colors">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#8B4513]/10 to-[#3D2B1F]/10 text-xs font-bold text-[#3D2B1F]">
                              {row.partyName.charAt(0)}
                            </span>
                            <div>
                              <p className="font-semibold text-foreground/90">{row.partyName}</p>
                              <p className="text-[10px] text-muted-foreground">{t('finance.closedLabel')}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums text-foreground/80">
                          {formatINR(row.originalAmount)}
                        </TableCell>
                        <TableCell className="text-right font-bold tabular-nums text-red-600/80">
                          {formatINR(row.finalSettlement)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-emerald-700/80">
                          {formatINR(row.totalVaddi)}
                        </TableCell>
                        <TableCell className="tabular-nums text-foreground/70">
                          {formatDate(row.closeDate, locale)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
                {filteredData.length > 0 && (
                  <TableFooter>
                    <SummaryRow columns={[
                      { value: t('common.grandTotal') },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.originalAmount, 0)), className: 'text-right tabular-nums' },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.finalSettlement, 0)), className: 'text-right tabular-nums text-red-600/80' },
                      { value: formatINR(filteredData.reduce((s, r) => s + r.totalVaddi, 0)), className: 'text-right tabular-nums text-emerald-700/80' },
                      { value: '' },
                    ]} />
                  </TableFooter>
                )}
              </Table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
