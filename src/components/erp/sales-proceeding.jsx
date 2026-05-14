
import { useState, useMemo, useCallback } from 'react'
import {
  Printer,
  Download,
  FileSpreadsheet,
  Share2,
  Calculator,
  TrendingUp,
  TrendingDown,
  Package,
  Truck,
  MapPin,
  Calendar,
  Hash,
  FileText,
  Building2,
  Wallet,
  Banknote,
  Receipt,
  IndianRupee,
  ArrowRight,
  Stamp,
  ClipboardList,
  ChevronDown,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

import { suppliers, consignments, challans, expenses } from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'
import { useTranslation } from '@/lib/i18n/use-translation'

// ── Color Constants ─────────────────────────────────────────
const C = {
  onion: '#C4652A',
  earth: '#3D2B1F',
  amber: '#D4A03C',
  harvest: '#6B8E23',
  saffron: '#CD853F',
}

// ── Helpers ─────────────────────────────────────────────────
const fmtINR = (n, decimals = 0) =>
  '₹' +
  Math.abs(n).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

const fmtNum = (n) =>
  n.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })

const fmtRate = (n) =>
  n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const fmtDate = (d, locale = 'en-IN') => {
  const dt = new Date(d)
  return dt.toLocaleDateString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

// ── Bilingual Header Cell ───────────────────────────────────
function BiHeader({  en, hi  }) {
  return (
    <div className="flex flex-col items-center gap-0">
      <span className="font-bold leading-tight">{en}</span>
      <span className="text-[10px] opacity-80 leading-tight font-normal">({hi})</span>
    </div>
  )
}

// ── Section Badge ───────────────────────────────────────────
function SectionBadge({  letter  }) {
  return (
    <span className="inline-flex size-7 items-center justify-center rounded-full bg-[#C4652A] text-xs font-bold text-white shadow-sm">
      {letter}
    </span>
  )
}

// ── Transport Info Field ────────────────────────────────────
function TransportField({
  labelEn,
  labelHi,
  value,
  icon: Icon,
}) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-[#D4A03C]/20 bg-gradient-to-br from-amber-50/40 to-white px-3 py-2.5">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[#3D2B1F]/8">
        <Icon className="size-4 text-[#C4652A]" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#3D2B1F]/50">
          {labelEn}
          <span className="ml-1 font-normal normal-case text-[#3D2B1F]/35">({labelHi})</span>
        </p>
        <p className="truncate text-sm font-bold text-[#3D2B1F] font-mono tabular-nums">{value}</p>
      </div>
    </div>
  )
}

// ── Main Component ──────────────────────────────────────────
export default function SalesProceeding() {
  const { selectedConsignment, language } = useAppStore()
  const t = useTranslation()
  const localeMap = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN' }
  const locale = localeMap[language] || 'en-IN'

  // Filter state
  const [selectedSupplierId, setSelectedSupplierId] = useState('SUP001')
  const [selectedConsignmentId, setSelectedConsignmentId] = useState(
    selectedConsignment || 'CON-2026-001'
  )
  const [dateFrom, setDateFrom] = useState('2026-05-06')
  const [dateTo, setDateTo] = useState('2026-05-10')
  const [isGenerated, setIsGenerated] = useState(true)

  // Filtered consignments for selected supplier
  const supplierConsignments = useMemo(
    () => consignments.filter((c) => c.supplierId === selectedSupplierId),
    [selectedSupplierId]
  )

  // When supplier changes, auto-select first consignment
  const handleSupplierChange = useCallback((val) => {
    setSelectedSupplierId(val)
    const first = consignments.find((c) => c.supplierId === val)
    if (first) {
      setSelectedConsignmentId(first.id)
    }
  }, [])

  // Selected consignment data
  const consignment = useMemo(
    () => consignments.find((c) => c.id === selectedConsignmentId),
    [selectedConsignmentId]
  )

  // Related challans
  const relatedChallans = useMemo(
    () => challans.filter((ch) => ch.consignmentId === selectedConsignmentId),
    [selectedConsignmentId]
  )

  // Related expenses
  const relatedExpenses = useMemo(
    () => expenses.filter((e) => e.consignmentId === selectedConsignmentId),
    [selectedConsignmentId]
  )

  // ── Derived calculations ──────────────────────────────────
  const totalSoldWeight = useMemo(
    () => relatedChallans.reduce((sum, ch) => sum + ch.totalWeight, 0),
    [relatedChallans]
  )
  const totalSoldPackets = useMemo(
    () => relatedChallans.reduce((sum, ch) => sum + ch.totalPackets, 0),
    [relatedChallans]
  )

  const grossSaleValue = useMemo(
    () => relatedChallans.reduce((sum, ch) => sum + ch.totalAmount, 0),
    [relatedChallans]
  )

  const totalExpenses = useMemo(
    () => relatedExpenses.reduce((sum, e) => sum + e.amount, 0),
    [relatedExpenses]
  )

  const netSaleValue = grossSaleValue - totalExpenses

  const commissionBalance = netSaleValue - (consignment?.expectedValue ?? 0)
  const isCommissionEarned = commissionBalance >= 0

  // ── Grade-wise sales table data (mandi-style) ─────────────
  const gradeSalesData = useMemo(() => {
    if (!consignment) return []
    return consignment.grades.map((g) => {
      const soldItems = relatedChallans.flatMap((ch) =>
        ch.items.filter((it) => it.grade === g.grade)
      )
      const totalWeight = soldItems.reduce((s, it) => s + it.weight, 0)
      const totalAmount = soldItems.reduce((s, it) => s + it.amount, 0)
      const totalPackets = soldItems.reduce((s, it) => s + it.packets, 0)
      const avgRate = totalWeight > 0 ? totalAmount / totalWeight : 0
      const bhadee = g.grade === 'SADA' || g.grade === 'Damage' ? 50 : 0
      const actual = totalAmount - bhadee
      // Hindi names from grades
      const hindiMap = {
        A: t('challan.grade') + ' A',
        P: t('challan.grade') + ' P',
        I: t('challan.grade') + ' I',
        M: t('challan.grade') + ' M',
        SADA: t('challan.grade') + ' SADA',
        LA: t('challan.grade') + ' LA',
        Damage: t('stock.stockOut'),
      }
      return {
        grade: g.grade,
        hindiName: hindiMap[g.grade] || g.grade,
        packets: totalPackets,
        weight: totalWeight,
        rate: avgRate,
        total: totalAmount,
        bhadee,
        actual,
        truckFreight: 0,
      }
    })
  }, [consignment, relatedChallans])

  const gradeTotals = useMemo(() => {
    const t = {
      packets: 0,
      weight: 0,
      total: 0,
      bhadee: 0,
      actual: 0,
      truckFreight: 0,
    }
    for (const row of gradeSalesData) {
      t.packets += row.packets
      t.weight += row.weight
      t.total += row.total
      t.bhadee += row.bhadee
      t.actual += row.actual
      t.truckFreight += row.truckFreight
    }
    return t
  }, [gradeSalesData])

  // ── Expense list (mandi-style with bilingual) ─────────────
  const mandiExpenses = useMemo(() => {
    const expenseMap = {}
    for (const e of relatedExpenses) {
      expenseMap[e.expenseType] = (expenseMap[e.expenseType] || 0) + e.amount
    }
    const allExpenseItems = [
      { key: 'Transport', en: 'Truck Freight', hi: t('expense.transport') },
      { key: 'Railway', en: 'Railway Freight', hi: t('expense.transport') },
      { key: 'Under Charged', en: 'Under Charged', hi: t('expense.category') },
      { key: 'Demurrage', en: 'Demurrage', hi: t('expense.category') },
      { key: 'Station Commission', en: 'Station Commission', hi: t('challan.commission') },
      { key: 'Packing', en: 'Packet Charge', hi: t('expense.category') },
      { key: 'Sutti', en: 'Sutti Charge', hi: t('expense.category') },
      { key: 'Charity', en: 'Charity', hi: t('expense.category') },
      { key: 'Clerk', en: 'Clerk Charge', hi: t('expense.category') },
      { key: 'Loading', en: 'Loading Lorry', hi: t('expense.transport') },
      { key: 'Clearing', en: 'Clearing Charge', hi: t('expense.category') },
      { key: 'Unloading', en: 'Unloading Colly', hi: t('expense.transport') },
      { key: 'Advance', en: 'Advance', hi: t('expense.category') },
      { key: 'Commission', en: 'Commission', hi: t('challan.commission') },
    ]
    return allExpenseItems.map((item) => ({
      ...item,
      amount: expenseMap[item.key] || 0,
    }))
  }, [relatedExpenses])

  // ── Payment summary data ──────────────────────────────────
  const paymentItems = useMemo(() => {
    const cashPayment = Math.max(0, netSaleValue - (grossSaleValue * 0.1))
    return [
      { en: 'Hundi Payment', hi: t('common.paymentMode'), amount: 0 },
      { en: 'Hundi Commission', hi: t('challan.commission'), amount: 0 },
      { en: 'Draft', hi: t('common.bank'), amount: 0 },
      { en: 'Bank Commission', hi: t('challan.commission'), amount: 0 },
      { en: 'Registry Charge', hi: t('expense.category'), amount: 0 },
      { en: 'Cash Payment', hi: t('common.cash'), amount: Math.round(cashPayment * 100) / 100 },
    ]
  }, [netSaleValue, grossSaleValue])

  const totalPayment = useMemo(
    () => paymentItems.reduce((s, p) => s + p.amount, 0),
    [paymentItems]
  )

  const handleGenerate = () => {
    setIsGenerated(true)
  }

  const handlePrint = () => {
    window.print()
  }

  // ── EARLY RETURN if no consignment ────────────────────────
  if (!consignment) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-muted-foreground">{t('common.noData')}</p>
      </div>
    )
  }

  const supplier = suppliers.find((s) => s.id === consignment.supplierId)

  return (
    <div className="space-y-5">
      {/* ═══════════════════════════════════════════════════════
          TOP FILTER BAR — चयन करें / Select Filters
      ═══════════════════════════════════════════════════════ */}
      <Card className="rounded-xl border border-[#D4A03C]/30 shadow-sm bg-gradient-to-r from-amber-50/30 to-white">
        <CardContent className="px-5 py-4">
          <div className="flex flex-wrap items-end gap-4">
            {/* Supplier / सप्लायर */}
            <div className="min-w-[180px] flex-1 space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#3D2B1F]/70">
                {t('challan.supplier')}
              </label>
              <Select value={selectedSupplierId} onValueChange={handleSupplierChange}>
                <SelectTrigger className="w-full border-[#D4A03C]/40 focus:ring-[#C4652A]/20">
                  <SelectValue placeholder="{t('challan.supplier')}" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers
                    .filter((s) => s.active)
                    .map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {/* Consignment / कंसाइनमेंट */}
            <div className="min-w-[160px] flex-1 space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#3D2B1F]/70">
                {t('challan.consignmentRef')}
              </label>
              <Select
                value={selectedConsignmentId}
                onValueChange={setSelectedConsignmentId}
              >
                <SelectTrigger className="w-full border-[#D4A03C]/40 focus:ring-[#C4652A]/20">
                  <SelectValue placeholder="{t('challan.consignmentRef')}" />
                </SelectTrigger>
                <SelectContent>
                  {supplierConsignments.length > 0 ? (
                    supplierConsignments.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.id}
                      </SelectItem>
                    ))
                  ) : (
                    consignments.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.id} — {c.supplierName}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Date From */}
            <div className="min-w-[140px] space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#3D2B1F]/70">
                {t('common.from')} {t('common.date')}
              </label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="border-[#D4A03C]/40 focus:ring-[#C4652A]/20"
              />
            </div>

            {/* Date To */}
            <div className="min-w-[140px] space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#3D2B1F]/70">
                {t('common.to')} {t('common.date')}
              </label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="border-[#D4A03C]/40 focus:ring-[#C4652A]/20"
              />
            </div>

            {/* Generate Button */}
            <div className="min-w-[200px]">
              <Button
                onClick={handleGenerate}
                className="w-full gap-2 bg-gradient-to-r from-[#C4652A] to-[#D4A03C] hover:from-[#C4652A]/90 hover:to-[#D4A03C]/90 text-white shadow-md shadow-[#C4652A]/20 transition-all duration-200"
              >
                <Calculator className="size-4" />
                {t('reports.generateReport')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {isGenerated && (
        <>
          {/* ═══════════════════════════════════════════════════
              1. COMPANY HEADER — कंपनी शीर्षक
          ═══════════════════════════════════════════════════ */}
          <Card className="rounded-xl border-2 border-[#D4A03C]/50 shadow-lg shadow-[#D4A03C]/10 overflow-hidden">
            <CardHeader className="border-b-2 border-[#D4A03C]/30 bg-gradient-to-r from-[#3D2B1F]/[0.04] via-amber-50/80 to-[#3D2B1F]/[0.04] pb-4 pt-6">
              <div className="text-center">
                {/* Company Name */}
                <div className="flex items-center justify-center gap-2.5">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#C4652A] to-[#D4A03C] flex items-center justify-center shadow-md">
                    <Building2 className="size-4 text-white" />
                  </div>
                  <h1 className="text-xl font-extrabold uppercase tracking-[0.15em] text-[#3D2B1F] sm:text-2xl">
                    {t('app.companyName')}
                  </h1>
                </div>

                {/* Subtitle — bilingual */}
                <p className="mt-1.5 text-xs font-medium text-[#3D2B1F]/60 sm:text-sm">
                  {t('app.subtitle')}
                </p>

                {/* Gold divider */}
                <div className="mx-auto mt-3 h-[2px] w-72 bg-gradient-to-r from-transparent via-[#D4A03C] to-transparent" />

                {/* Title in bordered box */}
                <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-md border-2 border-[#3D2B1F]/20 bg-white/80 px-6 py-2.5 shadow-sm">
                  <Stamp className="size-5 text-[#C4652A]" />
                  <h2 className="text-lg font-black uppercase tracking-[0.2em] text-[#3D2B1F] sm:text-xl">
                    {t('sales.salesPrintTitle')}
                  </h2>
                  <span className="text-[#D4A03C] font-bold">|</span>
                  <span className="text-base font-bold text-[#C4652A] sm:text-lg">{t('sales.title')}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4 pb-5">
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Badge className="bg-[#3D2B1F]/10 text-[#3D2B1F] hover:bg-[#3D2B1F]/15 border-0 px-3 py-1.5 text-xs font-semibold gap-1.5">
                  <Package className="size-3.5" />
                  {t('challan.supplier')}:{' '}
                  <span className="font-mono font-bold">{consignment.supplierName}</span>
                </Badge>
                {supplier?.place && (
                  <Badge className="bg-[#C4652A]/10 text-[#C4652A] hover:bg-[#C4652A]/15 border-0 px-3 py-1.5 text-xs font-semibold gap-1.5">
                    <MapPin className="size-3.5" />
                    {supplier.place}
                  </Badge>
                )}
                <Badge
                  className={
                    consignment.status === 'Fully Sold'
                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-0 px-3 py-1.5 text-xs font-semibold'
                      : consignment.status === 'Partially Sold'
                      ? 'bg-amber-50 text-amber-700 hover:bg-amber-100 border-0 px-3 py-1.5 text-xs font-semibold'
                      : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border-0 px-3 py-1.5 text-xs font-semibold'
                  }
                >
                  {consignment.status === 'Fully Sold'
                    ? t('stock.liveStock')
                    : consignment.status === 'Partially Sold'
                    ? t('stock.consignmentStock')
                    : t('stock.godownStock')}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* ═══════════════════════════════════════════════════
              2. TRANSPORTATION HEADER — परिवहन विवरण
          ═══════════════════════════════════════════════════ */}
          <Card className="rounded-xl border border-[#CD853F]/30 shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="flex items-center gap-2.5 text-[15px] font-bold text-[#3D2B1F]">
                <SectionBadge letter="A" />
                {t('expense.transport')}
                <span className="text-sm font-normal text-[#C4652A]/70 ml-1">{t('expense.transport')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                <TransportField
                  labelEn="From"
                  labelHi={t('common.from')}
                  value={supplier?.place || 'Nasik'}
                  icon={MapPin}
                />
                <TransportField
                  labelEn="To"
                  labelHi={t('common.to')}
                  value="Sheoraphuli"
                  icon={MapPin}
                />
                <TransportField
                  labelEn="Truck / Wagon No"
                  labelHi={t('challan.vehicleNumber')}
                  value={consignment.lorryNo}
                  icon={Truck}
                />
                <TransportField
                  labelEn="Invoice No"
                  labelHi={t('challan.challanNumber')}
                  value="INV-2026-001"
                  icon={FileText}
                />
                <TransportField
                  labelEn="Packets"
                  labelHi={t('challan.totalBags')}
                  value={consignment.totalPackets}
                  icon={Package}
                />
                <TransportField
                  labelEn="R/R"
                  labelHi={t('challan.challanNumber')}
                  value="RR-4567"
                  icon={Receipt}
                />
                <TransportField
                  labelEn="Booking Date"
                  labelHi={t('common.date')}
                  value={fmtDate(consignment.date, locale)}
                  icon={Calendar}
                />
                <TransportField
                  labelEn="Arrival Date"
                  labelHi={t('common.date')}
                  value={fmtDate(consignment.arrivalDate, locale)}
                  icon={Calendar}
                />
              </div>
            </CardContent>
          </Card>

          {/* ═══════════════════════════════════════════════════
              3. MAIN TABLE — बिक्री विवरण (Grade-wise Sales)
          ═══════════════════════════════════════════════════ */}
          <Card className="rounded-xl border border-[#CD853F]/30 shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="flex items-center gap-2.5 text-[15px] font-bold text-[#3D2B1F]">
                <SectionBadge letter="B" />
                {t('sales.salesSummary')}
                <span className="text-sm font-normal text-[#C4652A]/70 ml-1">{t('sales.title')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 pb-5 sm:px-5">
              <div className="overflow-hidden rounded-lg border border-[#3D2B1F]/10">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:from-[#3D2B1F] hover:to-[#8B4513]">
                      <TableHead className="w-28 text-center text-amber-50">
                        <BiHeader en="Grade" hi={t('challan.grade')} />
                      </TableHead>
                      <TableHead className="text-center text-amber-50">
                        <BiHeader en="Packets" hi={t('challan.totalBags')} />
                      </TableHead>
                      <TableHead className="text-center text-amber-50">
                        <BiHeader en="Weight" hi={t('stock.weight')} />
                      </TableHead>
                      <TableHead className="text-center text-amber-50">
                        <BiHeader en="Rate/kg" hi={t('challan.rate')} />
                      </TableHead>
                      <TableHead className="text-center text-amber-50">
                        <BiHeader en="Total ₹" hi={t('common.grandTotal')} />
                      </TableHead>
                      <TableHead className="text-center text-amber-50">
                        <BiHeader en="Bhadee/Loss" hi={t('challan.hamali')} />
                      </TableHead>
                      <TableHead className="text-center text-amber-50">
                        <BiHeader en="Actual ₹" hi={t('challan.netAmount')} />
                      </TableHead>
                      <TableHead className="text-center text-amber-50">
                        <BiHeader en="Truck Freight" hi={t('expense.transport')} />
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {gradeSalesData.map((row, i) => (
                      <TableRow
                        key={row.grade}
                        className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}
                      >
                        <TableCell className="text-center">
                          <div className="flex flex-col items-center">
                            <Badge
                              variant="outline"
                              className="border-[#C4652A]/40 text-[#C4652A] font-bold text-xs px-2.5"
                            >
                              {row.grade}
                            </Badge>
                            <span className="text-[10px] text-[#3D2B1F]/50 mt-0.5">
                              {row.hindiName}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center font-medium font-mono tabular-nums">
                          {row.packets || '-'}
                        </TableCell>
                        <TableCell className="text-center font-medium font-mono tabular-nums">
                          {row.weight > 0 ? fmtNum(row.weight) : '-'}
                        </TableCell>
                        <TableCell className="text-center font-medium font-mono tabular-nums">
                          {row.rate > 0 ? `₹${fmtRate(row.rate)}` : '-'}
                        </TableCell>
                        <TableCell className="text-center font-semibold font-mono tabular-nums text-[#3D2B1F]">
                          {row.total > 0 ? fmtINR(row.total) : '-'}
                        </TableCell>
                        <TableCell className="text-center font-mono tabular-nums text-[#C4652A]">
                          {row.bhadee > 0 ? row.bhadee : '-'}
                        </TableCell>
                        <TableCell className="text-center font-semibold font-mono tabular-nums text-[#3D2B1F]">
                          {row.actual > 0 ? fmtINR(row.actual) : '-'}
                        </TableCell>
                        <TableCell className="text-center font-mono tabular-nums text-[#CD853F]">
                          {row.truckFreight > 0 ? fmtINR(row.truckFreight) : '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow className="bg-gradient-to-r from-[#3D2B1F]/[0.08] to-[#3D2B1F]/[0.04] hover:from-[#3D2B1F]/[0.08] hover:to-[#3D2B1F]/[0.04] font-bold border-t-2 border-[#3D2B1F]/20">
                      <TableCell className="text-center text-[#3D2B1F] font-bold">
                        <div className="flex flex-col items-center">
                          <span>{t('common.total')}</span>
                          <span className="text-[10px] font-normal text-[#C4652A]">{t('common.grandTotal')}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-mono tabular-nums text-[#3D2B1F] font-bold">
                        {fmtNum(gradeTotals.packets)}
                      </TableCell>
                      <TableCell className="text-center font-mono tabular-nums text-[#3D2B1F] font-bold">
                        {fmtNum(gradeTotals.weight)}
                      </TableCell>
                      <TableCell />
                      <TableCell className="text-center font-mono tabular-nums text-[#3D2B1F] font-bold">
                        {fmtINR(gradeTotals.total)}
                      </TableCell>
                      <TableCell className="text-center font-mono tabular-nums text-[#C4652A] font-bold">
                        {gradeTotals.bhadee > 0 ? gradeTotals.bhadee : '-'}
                      </TableCell>
                      <TableCell className="text-center font-mono tabular-nums text-[#3D2B1F] font-bold">
                        {fmtINR(gradeTotals.actual)}
                      </TableCell>
                      <TableCell className="text-center font-mono tabular-nums text-[#CD853F] font-bold">
                        {gradeTotals.truckFreight > 0 ? fmtINR(gradeTotals.truckFreight) : '-'}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>

              {/* Summary badges below table */}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Badge className="bg-[#6B8E23]/10 text-[#6B8E23] hover:bg-[#6B8E23]/15 border-0 px-3 py-1.5 text-xs font-semibold gap-1.5">
                  <TrendingUp className="size-3.5" />
                  {t('sales.totalSales')}: <span className="font-mono font-bold">{fmtINR(grossSaleValue)}</span>
                </Badge>
                <Badge className="bg-[#3D2B1F]/10 text-[#3D2B1F] hover:bg-[#3D2B1F]/15 border-0 px-3 py-1.5 text-xs font-semibold gap-1.5">
                  <Package className="size-3.5" />
                  {t('stock.totalBags')}: <span className="font-mono font-bold">{fmtNum(totalSoldPackets)}</span>
                </Badge>
                <Badge className="bg-[#C4652A]/10 text-[#C4652A] hover:bg-[#C4652A]/15 border-0 px-3 py-1.5 text-xs font-semibold gap-1.5">
                  <IndianRupee className="size-3.5" />
                  {t('stock.weight')}: <span className="font-mono font-bold">{fmtNum(totalSoldWeight)} kg</span>
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* ═══════════════════════════════════════════════════
              4. EXPENSES — खर्च विवरण
          ═══════════════════════════════════════════════════ */}
          <Card className="rounded-xl border border-[#CD853F]/30 shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="flex items-center gap-2.5 text-[15px] font-bold text-[#3D2B1F]">
                <SectionBadge letter="C" />
                {t('expense.expenseSummary')}
                <span className="text-sm font-normal text-[#C4652A]/70 ml-1">{t('expense.title')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 pb-5 sm:px-5">
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_300px]">
                {/* Left: Expense Table */}
                <div className="overflow-hidden rounded-lg border border-[#3D2B1F]/10">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:from-[#3D2B1F] hover:to-[#8B4513]">
                        <TableHead className="text-amber-50 w-10 text-center">#</TableHead>
                        <TableHead className="text-amber-50">
                          <BiHeader en="Expense" hi={t('expense.title')} />
                        </TableHead>
                        <TableHead className="text-right text-amber-50">
                          <BiHeader en="Amount ₹" hi={t('common.amount')} />
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mandiExpenses.map((item, i) => (
                        <TableRow
                          key={item.key}
                          className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}
                        >
                          <TableCell className="text-center text-xs text-[#3D2B1F]/40 font-mono">
                            {i + 1}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-[#3D2B1F]">
                                {item.en}
                              </span>
                              <span className="text-[10px] text-[#C4652A]/60">
                                ({item.hi})
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums text-sm">
                            {item.amount > 0 ? (
                              <span className="font-semibold text-[#3D2B1F]">
                                {fmtINR(item.amount, item.amount % 1 !== 0 ? 2 : 0)}
                              </span>
                            ) : (
                              <span className="text-[#3D2B1F]/25">-</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                    <TableFooter>
                      <TableRow className="bg-gradient-to-r from-[#3D2B1F]/[0.08] to-[#3D2B1F]/[0.04] hover:from-[#3D2B1F]/[0.08] hover:to-[#3D2B1F]/[0.04] font-bold border-t-2 border-[#3D2B1F]/20">
                        <TableCell colSpan={2} className="text-[#3D2B1F] font-bold">
                          <div className="flex flex-col">
                            <span>{t('expense.totalExpenses')}</span>
                            <span className="text-[10px] font-normal text-[#C4652A]">{t('expense.totalExpenses')}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono tabular-nums text-[#3D2B1F] font-bold">
                          {fmtINR(totalExpenses, totalExpenses % 1 !== 0 ? 2 : 0)}
                        </TableCell>
                      </TableRow>
                    </TableFooter>
                  </Table>
                </div>

                {/* Right: Expense summary mini-cards */}
                <div className="space-y-3">
                  <div className="rounded-xl border border-[#D4A03C]/20 bg-gradient-to-br from-amber-50/50 to-white p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-lg bg-[#C4652A]/10">
                        <Receipt className="size-5 text-[#C4652A]" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#3D2B1F]/50">
                          {t('expense.expenseSummary')} / Kg
                        </p>
                        <p className="text-xl font-bold font-mono tabular-nums text-[#3D2B1F]">
                          ₹
                          {totalSoldWeight > 0
                            ? fmtRate(totalExpenses / totalSoldWeight)
                            : '0.00'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#D4A03C]/20 bg-gradient-to-br from-amber-50/50 to-white p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-lg bg-[#D4A03C]/10">
                        <Package className="size-5 text-[#D4A03C]" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#3D2B1F]/50">
                          {t('expense.expenseSummary')} / {t('stock.totalBags')}
                        </p>
                        <p className="text-xl font-bold font-mono tabular-nums text-[#3D2B1F]">
                          ₹
                          {totalSoldPackets > 0
                            ? fmtRate(totalExpenses / totalSoldPackets)
                            : '0.00'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#D4A03C]/20 bg-gradient-to-br from-amber-50/50 to-white p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-lg bg-[#6B8E23]/10">
                        <ClipboardList className="size-5 text-[#6B8E23]" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#3D2B1F]/50">
                          {t('expense.expenseSummary')} % {t('sales.totalSales')}
                        </p>
                        <p className="text-xl font-bold font-mono tabular-nums text-[#3D2B1F]">
                          {grossSaleValue > 0
                            ? ((totalExpenses / grossSaleValue) * 100).toFixed(1)
                            : '0.0'}
                          %
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 space-y-1">
                      <div className="h-2.5 w-full rounded-full bg-[#3D2B1F]/5 overflow-hidden">
                        <div
                          className="h-2.5 rounded-full bg-gradient-to-r from-[#C4652A] to-[#D4A03C] transition-all duration-500"
                          style={{
                            width: `${Math.min(
                              grossSaleValue > 0
                                ? (totalExpenses / grossSaleValue) * 100
                                : 0,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ═══════════════════════════════════════════════════
              5. PAYMENT SUMMARY — भुगतान विवरण
          ═══════════════════════════════════════════════════ */}
          <Card className="rounded-xl border border-[#CD853F]/30 shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="flex items-center gap-2.5 text-[15px] font-bold text-[#3D2B1F]">
                <SectionBadge letter="D" />
                {t('sales.paymentStatus')}
                <span className="text-sm font-normal text-[#C4652A]/70 ml-1">{t('sales.paymentStatus')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 pb-5 sm:px-5">
              <div className="overflow-hidden rounded-lg border border-[#3D2B1F]/10 max-w-lg">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:from-[#3D2B1F] hover:to-[#8B4513]">
                      <TableHead className="text-amber-50 w-10 text-center">#</TableHead>
                      <TableHead className="text-amber-50">
                        <BiHeader en="Payment" hi={t('sales.paymentStatus')} />
                      </TableHead>
                      <TableHead className="text-right text-amber-50">
                        <BiHeader en="Amount ₹" hi={t('common.amount')} />
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paymentItems.map((item, i) => (
                      <TableRow
                        key={item.en}
                        className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}
                      >
                        <TableCell className="text-center text-xs text-[#3D2B1F]/40 font-mono">
                          {i + 1}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-[#3D2B1F]">
                              {item.en}
                            </span>
                            <span className="text-[10px] text-[#C4652A]/60">
                              ({item.hi})
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono tabular-nums text-sm">
                          {item.amount > 0 ? (
                            <span className="font-semibold text-[#3D2B1F]">
                              {fmtINR(item.amount, item.amount % 1 !== 0 ? 2 : 0)}
                            </span>
                          ) : (
                            <span className="text-[#3D2B1F]/25">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow className="bg-gradient-to-r from-[#3D2B1F]/[0.08] to-[#3D2B1F]/[0.04] hover:from-[#3D2B1F]/[0.08] hover:to-[#3D2B1F]/[0.04] font-bold border-t-2 border-[#3D2B1F]/20">
                      <TableCell colSpan={2} className="text-[#3D2B1F] font-bold">
                        <div className="flex flex-col">
                          <span>Total</span>
                          <span className="text-[10px] font-normal text-[#C4652A]">{t('common.total')}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-[#3D2B1F] font-bold">
                        {fmtINR(totalPayment, totalPayment % 1 !== 0 ? 2 : 0)}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* ═══════════════════════════════════════════════════
              6. COMMISSION CALCULATION — {t('challan.commission')}
                 (Highlighted gold-bordered card)
          ═══════════════════════════════════════════════════ */}
          <Card className="rounded-xl border-2 border-[#D4A03C] bg-gradient-to-br from-amber-50/60 via-white to-amber-50/30 shadow-lg shadow-[#D4A03C]/10">
            <CardHeader className="border-b-2 border-[#D4A03C]/30 bg-gradient-to-r from-amber-50/80 via-[#D4A03C]/10 to-amber-50/80 pb-3 pt-4 px-5">
              <CardTitle className="flex items-center gap-2.5 text-[15px] font-bold text-[#3D2B1F]">
                <SectionBadge letter="E" />
                Commission Calculation
                <span className="text-sm font-normal text-[#C4652A]/70 ml-1">{t('challan.commission')}</span>
                <Calculator className="ml-1 size-4 text-[#D4A03C]" />
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 pb-6 px-5">
              {/* Accounting-style computation layout */}
              <div className="mx-auto max-w-2xl space-y-0">
                {/* Gross Sale Value / कुल बिक्री मूल्य */}
                <div className="flex items-baseline justify-between py-3">
                  <span className="text-sm font-medium text-[#3D2B1F]/80">
                    {t('sales.totalSales')}
                  </span>
                  <span className="text-sm font-bold text-[#3D2B1F] font-mono tabular-nums tracking-wide">
                    {fmtINR(grossSaleValue)}
                  </span>
                </div>

                {/* Total Expenses / कुल खर्च */}
                <div className="flex items-baseline justify-between py-3 border-t-2 border-dashed border-[#D4A03C]/50">
                  <span className="text-sm font-medium text-[#3D2B1F]/80">
                    <span className="mr-2 font-bold text-red-500">(&minus;)</span>
                    {t('expense.totalExpenses')}
                  </span>
                  <span className="text-sm font-bold text-red-600 font-mono tabular-nums tracking-wide">
                    {fmtINR(totalExpenses, totalExpenses % 1 !== 0 ? 2 : 0)}
                  </span>
                </div>

                {/* Separator line */}
                <div className="border-t-2 border-[#D4A03C]/50 my-1" />

                {/* Balance / शेष */}
                <div className="flex items-baseline justify-between py-3">
                  <span className="text-sm font-semibold text-[#3D2B1F]">
                    <span className="mr-2 font-bold text-[#3D2B1F]">=</span>
                    {t('sales.pendingPayments')}
                  </span>
                  <span className="text-base font-bold text-[#3D2B1F] font-mono tabular-nums tracking-wide">
                    {fmtINR(netSaleValue, netSaleValue % 1 !== 0 ? 2 : 0)}
                  </span>
                </div>

                {/* Double-line separator for final result */}
                <div className="border-t-4 border-double border-[#3D2B1F] my-2" />

                {/* Final Result Card */}
                <div
                  className={`mt-4 rounded-xl border-2 p-5 transition-all ${
                    isCommissionEarned
                      ? 'border-emerald-400/60 bg-gradient-to-r from-emerald-50/70 to-emerald-50/30'
                      : 'border-red-400/60 bg-gradient-to-r from-red-50/70 to-red-50/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex size-12 items-center justify-center rounded-full ${
                          isCommissionEarned ? 'bg-emerald-100' : 'bg-red-100'
                        }`}
                      >
                        {isCommissionEarned ? (
                          <TrendingUp className="size-6 text-emerald-600" />
                        ) : (
                          <TrendingDown className="size-6 text-red-600" />
                        )}
                      </div>
                      <div>
                        <span
                          className={`text-sm font-bold ${
                            isCommissionEarned ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {isCommissionEarned
                            ? t('challan.commission')
                            : t('sales.pendingPayments')}
                        </span>
                        <p className="text-[11px] text-[#3D2B1F]/40 mt-0.5">
                          {isCommissionEarned
                            ? t('sales.salesSummary')
                            : t('sales.pendingPayments')}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-2xl font-black font-mono tabular-nums ${
                        isCommissionEarned ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {fmtINR(Math.abs(commissionBalance), Math.abs(commissionBalance) % 1 !== 0 ? 2 : 0)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ═══════════════════════════════════════════════════
              7. BOTTOM ACTIONS — कार्य बटन
          ═══════════════════════════════════════════════════ */}
          <Card className="rounded-xl border border-[#CD853F]/20 shadow-sm bg-gradient-to-r from-[#3D2B1F]/[0.02] to-white">
            <CardContent className="px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#3D2B1F]/40">
                  {t('common.actions')}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={handlePrint}
                    className="gap-2 border-[#3D2B1F]/20 text-[#3D2B1F] hover:bg-[#3D2B1F]/5"
                  >
                    <Printer className="size-4" />
                    <span className="hidden sm:inline">Print /</span> {t('common.print')}
                  </Button>
                  <Button
                    variant="outline"
                    className="gap-2 border-[#C4652A]/30 text-[#C4652A] hover:bg-[#C4652A]/5"
                  >
                    <Download className="size-4" />
                    <span className="hidden sm:inline">Export PDF /</span> PDF
                  </Button>
                  <Button
                    variant="outline"
                    className="gap-2 border-[#6B8E23]/30 text-[#6B8E23] hover:bg-[#6B8E23]/5"
                  >
                    <FileSpreadsheet className="size-4" />
                    <span className="hidden sm:inline">Export Excel /</span> Excel
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="gap-2 bg-gradient-to-r from-[#C4652A] to-[#D4A03C] hover:from-[#C4652A]/90 hover:to-[#D4A03C]/90 text-white shadow-md shadow-[#C4652A]/15">
                        <Share2 className="size-4" />
                        <span className="hidden sm:inline">Share /</span> {t('common.export')}
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{t('common.export')} / Share Sales Proceeding</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 pt-2">
                        <p className="text-sm text-[#3D2B1F]/60">
                          {t('sales.title')} - {t('common.export')}
                        </p>
                        <div className="flex flex-col gap-2">
                          <Button variant="outline" className="justify-start gap-2">
                            <FileText className="size-4" /> WhatsApp
                          </Button>
                          <Button variant="outline" className="justify-start gap-2">
                            <Download className="size-4" /> PDF
                          </Button>
                          <Button variant="outline" className="justify-start gap-2">
                            <Share2 className="size-4" /> {t('common.export')}
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
