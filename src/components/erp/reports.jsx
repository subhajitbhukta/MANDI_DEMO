
import { useState, useMemo } from 'react'
import {
  Package, IndianRupee, Users, UserCheck, Tag, TrendingUp,
  Receipt, Percent, Clock, AlertTriangle, Truck, ArrowLeft,
  Printer, Download, FileSpreadsheet, Search, CalendarDays,
  Filter, BarChart3, Warehouse, X, CircleDollarSign, Activity,
  BookOpen,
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
import { Separator } from '@/components/ui/separator'
import {
  consignments, challans, expenses, suppliers, buyers, vehicles, stockData,
} from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'
import { useTranslation } from '@/lib/i18n/use-translation'

// ── Constants ──────────────────────────────────────────────
const EARTH_PALETTES = [
  { bg: 'bg-gradient-to-br from-amber-100 to-amber-50', iconBg: 'bg-gradient-to-br from-[#C4652A] to-[#D4A03C]', text: 'text-amber-700', border: 'border-amber-200/60', hover: 'hover:border-[#C4652A] hover:shadow-lg' },
  { bg: 'bg-gradient-to-br from-orange-100 to-orange-50', iconBg: 'bg-gradient-to-br from-[#8B4513] to-[#C4652A]', text: 'text-orange-700', border: 'border-orange-200/60', hover: 'hover:border-[#C4652A] hover:shadow-lg' },
  { bg: 'bg-gradient-to-br from-emerald-100 to-emerald-50', iconBg: 'bg-gradient-to-br from-[#6B8E23] to-[#8B4513]', text: 'text-emerald-700', border: 'border-emerald-200/60', hover: 'hover:border-[#6B8E23] hover:shadow-lg' },
  { bg: 'bg-gradient-to-br from-yellow-100 to-yellow-50', iconBg: 'bg-gradient-to-br from-[#D4A03C] to-[#CD853F]', text: 'text-yellow-700', border: 'border-yellow-200/60', hover: 'hover:border-[#D4A03C] hover:shadow-lg' },
  { bg: 'bg-gradient-to-br from-lime-100 to-lime-50', iconBg: 'bg-gradient-to-br from-[#6B8E23] to-[#CD853F]', text: 'text-lime-700', border: 'border-lime-200/60', hover: 'hover:border-[#6B8E23] hover:shadow-lg' },
  { bg: 'bg-gradient-to-br from-teal-100 to-teal-50', iconBg: 'bg-gradient-to-br from-[#3D2B1F] to-[#6B8E23]', text: 'text-teal-700', border: 'border-teal-200/60', hover: 'hover:border-[#3D2B1F] hover:shadow-lg' },
  { bg: 'bg-gradient-to-br from-stone-100 to-stone-50', iconBg: 'bg-gradient-to-br from-[#8B4513] to-[#3D2B1F]', text: 'text-stone-700', border: 'border-stone-200/60', hover: 'hover:border-[#8B4513] hover:shadow-lg' },
  { bg: 'bg-gradient-to-br from-rose-100 to-rose-50', iconBg: 'bg-gradient-to-br from-[#C4652A] to-[#3D2B1F]', text: 'text-rose-700', border: 'border-rose-200/60', hover: 'hover:border-[#C4652A] hover:shadow-lg' },
  { bg: 'bg-gradient-to-br from-cyan-100 to-cyan-50', iconBg: 'bg-gradient-to-br from-[#6B8E23] to-[#3D2B1F]', text: 'text-cyan-700', border: 'border-cyan-200/60', hover: 'hover:border-[#6B8E23] hover:shadow-lg' },
  { bg: 'bg-gradient-to-br from-red-100 to-red-50', iconBg: 'bg-gradient-to-br from-[#C4652A] to-[#8B4513]', text: 'text-red-700', border: 'border-red-200/60', hover: 'hover:border-[#C4652A] hover:shadow-lg' },
  { bg: 'bg-gradient-to-br from-violet-100 to-violet-50', iconBg: 'bg-gradient-to-br from-[#3D2B1F] to-[#C4652A]', text: 'text-violet-700', border: 'border-violet-200/60', hover: 'hover:border-[#3D2B1F] hover:shadow-lg' },
]

const formatINR = (n) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })
const formatNum = (n) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 })

const LOCALE_MAP = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN' }

// ── Main Component ─────────────────────────────────────────
export default function Reports() {
  const t = useTranslation()
  const language = useAppStore(s => s.language)
  const locale = LOCALE_MAP[language] || 'en-IN'

  const formatDate = (d) => {
    const dt = new Date(d)
    return dt.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' })
  }

  const [selectedReport, setSelectedReport] = useState(null)
  const [dateFrom, setDateFrom] = useState('2026-05-01')
  const [dateTo, setDateTo] = useState('2026-05-10')
  const [filterSupplier, setFilterSupplier] = useState('all')
  const [filterBuyer, setFilterBuyer] = useState('all')
  const [filterGrade, setFilterGrade] = useState('all')
  const [filterVehicle, setFilterVehicle] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [ledgerPartyType, setLedgerPartyType] = useState('supplier')
  const [ledgerPartyId, setLedgerPartyId] = useState('all')

  // ── Report Configs (i18n keys) ────────────────────────
  const reportConfigs = [
    { id: 'daily-inward', titleKey: 'reports.dailyInward', descKey: 'reports.dailyInwardDesc', icon: Package, colorIndex: 0 },
    { id: 'daily-sales', titleKey: 'reports.dailySales', descKey: 'reports.dailySalesDesc', icon: IndianRupee, colorIndex: 1 },
    { id: 'supplier-wise', titleKey: 'reports.supplierWise', descKey: 'reports.supplierWiseDesc', icon: Users, colorIndex: 2 },
    { id: 'buyer-wise', titleKey: 'reports.buyerWise', descKey: 'reports.buyerWiseDesc', icon: UserCheck, colorIndex: 3 },
    { id: 'grade-wise', titleKey: 'reports.gradeWise', descKey: 'reports.gradeWiseDesc', icon: Tag, colorIndex: 4 },
    { id: 'consignment-profit', titleKey: 'reports.consignmentProfit', descKey: 'reports.consignmentProfitDesc', icon: TrendingUp, colorIndex: 5 },
    { id: 'expense', titleKey: 'reports.expenseReportTitle', descKey: 'reports.expenseReportDesc', icon: Receipt, colorIndex: 6 },
    { id: 'commission', titleKey: 'reports.commissionReportTitle', descKey: 'reports.commissionReportDesc', icon: Percent, colorIndex: 7 },
    { id: 'pending-stock', titleKey: 'reports.pendingStock', descKey: 'reports.pendingStockDesc', icon: Clock, colorIndex: 8 },
    { id: 'damage-loss', titleKey: 'reports.damageLoss', descKey: 'reports.damageLossDesc', icon: AlertTriangle, colorIndex: 9 },
    { id: 'vehicle-lorry', titleKey: 'reports.vehicleLorry', descKey: 'reports.vehicleLorryDesc', icon: Truck, colorIndex: 10 },
    { id: 'ledger', titleKey: 'reports.ledger', descKey: 'reports.ledgerDesc', icon: BookOpen, colorIndex: 2 },
  ]

  const handleBack = () => { setSelectedReport(null); setSearchQuery('') }
  const handlePrint = () => { window.print() }
  const handleExportPDF = () => { alert(t('reports.pdfExportMsg')) }
  const handleExportExcel = () => { alert(t('reports.excelExportMsg')) }

  // ── Filter bar ─────────────────────────────────────────
  const renderFilterBar = (filters) => (
    <Card className="rounded-xl border border-amber-100/60 shadow-sm">
      <CardContent className="p-4">
        <div className="flex flex-wrap items-end gap-3">
          {filters.includes('search') && (
            <div className="flex-1 min-w-[200px] space-y-1.5">
              <Label className="text-[11px] font-medium text-muted-foreground">{t('reports.search')}</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                <Input placeholder={t('reports.search') + '...'} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 h-9 border-amber-200/60 focus-visible:ring-[#C4652A]/30" />
              </div>
            </div>
          )}
          {filters.includes('date') && (
            <>
              <div className="space-y-1.5">
                <Label className="text-[11px] font-medium text-muted-foreground">{t('reports.from')}</Label>
                <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-9 w-[150px] border-amber-200/60" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] font-medium text-muted-foreground">{t('reports.to')}</Label>
                <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="h-9 w-[150px] border-amber-200/60" />
              </div>
            </>
          )}
          {filters.includes('supplier') && (
            <div className="space-y-1.5">
              <Label className="text-[11px] font-medium text-muted-foreground">{t('reports.supplier')}</Label>
              <Select value={filterSupplier} onValueChange={setFilterSupplier}>
                <SelectTrigger className="h-9 w-[180px] border-amber-200/60"><SelectValue placeholder={t('reports.allSuppliers')} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('reports.allSuppliers')}</SelectItem>
                  {suppliers.filter(s => s.active).map((s) => (<SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          )}
          {filters.includes('buyer') && (
            <div className="space-y-1.5">
              <Label className="text-[11px] font-medium text-muted-foreground">{t('reports.buyer')}</Label>
              <Select value={filterBuyer} onValueChange={setFilterBuyer}>
                <SelectTrigger className="h-9 w-[180px] border-amber-200/60"><SelectValue placeholder={t('reports.allBuyers')} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('reports.allBuyers')}</SelectItem>
                  {buyers.map((b) => (<SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          )}
          {filters.includes('grade') && (
            <div className="space-y-1.5">
              <Label className="text-[11px] font-medium text-muted-foreground">{t('reports.grade')}</Label>
              <Select value={filterGrade} onValueChange={setFilterGrade}>
                <SelectTrigger className="h-9 w-[120px] border-amber-200/60"><SelectValue placeholder={t('reports.allGrades')} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('reports.allGrades')}</SelectItem>
                  <SelectItem value="A">{t('reports.gradeA')}</SelectItem>
                  <SelectItem value="P">{t('reports.gradeP')}</SelectItem>
                  <SelectItem value="I">{t('reports.gradeI')}</SelectItem>
                  <SelectItem value="M">{t('reports.gradeM')}</SelectItem>
                  <SelectItem value="LA">{t('reports.gradeLA')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          {filters.includes('vehicle') && (
            <div className="space-y-1.5">
              <Label className="text-[11px] font-medium text-muted-foreground">{t('reports.vehicle')}</Label>
              <Select value={filterVehicle} onValueChange={setFilterVehicle}>
                <SelectTrigger className="h-9 w-[200px] border-amber-200/60"><SelectValue placeholder={t('reports.allVehicles')} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('reports.allVehicles')}</SelectItem>
                  {vehicles.map((v) => (<SelectItem key={v.id} value={v.id}>{v.number}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          )}
          <Button variant="ghost" size="sm" className="h-9 gap-1 text-muted-foreground hover:bg-amber-50" onClick={() => { setFilterSupplier('all'); setFilterBuyer('all'); setFilterGrade('all'); setFilterVehicle('all'); setSearchQuery(''); }}>
            <X className="size-3.5" /> {t('reports.reset')}
          </Button>
        </div>
      </CardContent>
    </Card>
  )

  // ── Export buttons ─────────────────────────────────────
  const renderExportButtons = () => (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" className="gap-1.5 border-amber-200/60 text-[#8B4513] hover:bg-amber-50" onClick={handlePrint}>
        <Printer className="size-3.5" /> {t('reports.print')}
      </Button>
      <Button variant="outline" size="sm" className="gap-1.5 border-amber-200/60 text-[#8B4513] hover:bg-amber-50" onClick={handleExportPDF}>
        <Download className="size-3.5" /> PDF
      </Button>
      <Button variant="outline" size="sm" className="gap-1.5 border-amber-200/60 text-[#8B4513] hover:bg-amber-50" onClick={handleExportExcel}>
        <FileSpreadsheet className="size-3.5" /> Excel
      </Button>
    </div>
  )

  // ── Report header with back button ──────────────────────
  const renderReportHeader = (titleKey, descKey) => (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="size-9 hover:bg-amber-50 text-[#8B4513]" onClick={handleBack}>
          <ArrowLeft className="size-5" />
        </Button>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#3D2B1F]">
            {t(titleKey)}
          </h2>
          <p className="text-sm text-muted-foreground">{t(descKey)}</p>
        </div>
      </div>
      {renderExportButtons()}
    </div>
  )

  // ── Summary card helper ─────────────────────────────────
  const renderSummaryCard = (labelKey, value, colorClass) => (
    <Card className="rounded-xl border border-amber-100/60 shadow-sm">
      <CardContent className="p-3 text-center">
        <p className="text-[11px] text-muted-foreground font-medium">{t(labelKey)}</p>
        <p className={`text-lg font-bold font-mono tabular-nums ${colorClass}`}>{value}</p>
      </CardContent>
    </Card>
  )

  // ══════════════════════════════════════════════════════════
  // REPORT CENTER LANDING
  // ══════════════════════════════════════════════════════════
  if (!selectedReport) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#3D2B1F] to-[#8B4513] shadow-lg shadow-[#3D2B1F]/20">
              <BarChart3 className="size-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                {t('reports.reportCenter')}
              </h1>
              <p className="text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: t('reports.reportCenterDesc') }} />
            </div>
          </div>
          <Badge variant="outline" className="w-fit gap-1.5 text-xs border-amber-200 text-amber-800 bg-amber-50/50 px-3 py-1.5">
            <BarChart3 className="size-3" />
            {t('reports.reportsAvailable')}
          </Badge>
        </div>

        <Separator className="bg-amber-100/60" />

        {/* Report Cards Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {reportConfigs.map((report) => {
            const Icon = report.icon
            const palette = EARTH_PALETTES[report.colorIndex]
            return (
              <Card
                key={report.id}
                className={`cursor-pointer transition-all duration-200 rounded-xl border ${palette.border} ${palette.hover} hover:-translate-y-1`}
                onClick={() => setSelectedReport(report.id)}
              >
                <CardContent className="flex flex-col items-start gap-3 p-5">
                  <div className={`flex size-12 items-center justify-center rounded-xl shadow-md ${palette.iconBg}`}>
                    <Icon className="size-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm leading-tight text-[#3D2B1F]">{t(report.titleKey)}</h3>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{t(report.descKey)}</p>
                  </div>
                  <Badge variant="secondary" className="text-[10px] mt-auto bg-amber-50 text-amber-700 border-amber-200/60">
                    {t('reports.clickToView')}
                  </Badge>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Quick Info */}
        <Card className="rounded-xl border border-amber-100/60 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CalendarDays className="size-4 text-[#D4A03C]" />
                <span>{t('reports.period')}: 01 {t('reports.from').toLowerCase()} 2026 – 10 {t('reports.to').toLowerCase()} 2026</span>
              </div>
              <div className="flex items-center gap-2">
                <Package className="size-4 text-[#C4652A]" />
                <span>{consignments.length} {t('reports.consignments')}</span>
              </div>
              <div className="flex items-center gap-2">
                <IndianRupee className="size-4 text-[#6B8E23]" />
                <span>{challans.length} {t('reports.challans')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Receipt className="size-4 text-[#8B4513]" />
                <span>{expenses.length} {t('reports.expns')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ══════════════════════════════════════════════════════════
  // INDIVIDUAL REPORT VIEWS
  // ══════════════════════════════════════════════════════════

  // ── 1. Daily Inward Report ─────────────────────────────
  const renderDailyInwardReport = () => {
    const filteredConsignments = consignments.filter((c) => {
      const matchDate = c.date >= dateFrom && c.date <= dateTo
      const matchSupplier = filterSupplier === 'all' || c.supplierId === filterSupplier
      const matchSearch = searchQuery === '' ||
        c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.supplierName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.lorryNo.toLowerCase().includes(searchQuery.toLowerCase())
      return matchDate && matchSupplier && matchSearch
    })

    const rows = filteredConsignments.flatMap((c) =>
      c.grades.map((g) => ({
        consignment: c.id, date: formatDate(c.date), supplier: c.supplierName,
        place: c.place, lorry: c.lorryNo, grade: g.grade, packets: g.packets,
        weight: g.receivedWeight, weightLoss: g.weightDiff,
      }))
    )

    const totalPackets = rows.reduce((s, r) => s + r.packets, 0)
    const totalWeight = rows.reduce((s, r) => s + r.weight, 0)
    const totalWeightLoss = rows.reduce((s, r) => s + r.weightLoss, 0)

    return (
      <div className="space-y-4">
        {renderReportHeader('reports.dailyInward', 'reports.dailyInwardDesc')}
        {renderFilterBar(['date', 'supplier', 'search'])}
        <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <div className="max-h-[520px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                    <TableHead className="text-white font-semibold text-xs">{t('reports.consignment')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.date')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.supplier')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.place')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.lorry')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.grade')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.packets')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.weight')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.weightLoss')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r, i) => (
                    <TableRow key={`${r.consignment}-${r.grade}-${i}`} className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}>
                      <TableCell className="font-medium text-amber-700 font-mono text-xs">{r.consignment}</TableCell>
                      <TableCell className="text-xs">{r.date}</TableCell>
                      <TableCell className="text-sm">{r.supplier}</TableCell>
                      <TableCell className="text-xs">{r.place}</TableCell>
                      <TableCell className="font-mono text-xs">{r.lorry}</TableCell>
                      <TableCell><Badge variant="outline" className="text-xs border-amber-300 text-amber-800 bg-amber-50/50">{r.grade}</Badge></TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(r.packets)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(r.weight)}</TableCell>
                      <TableCell className="text-right text-red-600 font-mono tabular-nums text-xs">{formatNum(r.weightLoss)}</TableCell>
                    </TableRow>
                  ))}
                  {rows.length === 0 && (
                    <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-8">{t('reports.noData')}</TableCell></TableRow>
                  )}
                </TableBody>
                {rows.length > 0 && (
                  <TableFooter>
                    <TableRow className="font-bold bg-gradient-to-r from-amber-50/80 to-orange-50/60">
                      <TableCell colSpan={6} className="text-[#3D2B1F]">{t('reports.total')}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums">{formatNum(totalPackets)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums">{formatNum(totalWeight)}</TableCell>
                      <TableCell className="text-right text-red-600 font-mono tabular-nums">{formatNum(totalWeightLoss)}</TableCell>
                    </TableRow>
                  </TableFooter>
                )}
              </Table>
            </div>
          </CardContent>
        </Card>
        {rows.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {renderSummaryCard('reports.totalConsignments', `${filteredConsignments.length}`, 'text-amber-700')}
            {renderSummaryCard('reports.totalPackets', formatNum(totalPackets), 'text-orange-700')}
            {renderSummaryCard('reports.totalWeight', `${formatNum(totalWeight)} kg`, 'text-emerald-700')}
            {renderSummaryCard('reports.totalLoss', `${formatNum(totalWeightLoss)} kg`, 'text-red-600')}
          </div>
        )}
      </div>
    )
  }

  // ── 2. Daily Sales Report ──────────────────────────────
  const renderDailySalesReport = () => {
    const filteredChallans = challans.filter((c) => {
      const matchDate = c.date >= dateFrom && c.date <= dateTo
      const matchBuyer = filterBuyer === 'all' || c.buyerId === filterBuyer
      const matchSearch = searchQuery === '' || c.id.toLowerCase().includes(searchQuery.toLowerCase()) || c.buyerName.toLowerCase().includes(searchQuery.toLowerCase())
      return matchDate && matchBuyer && matchSearch
    })

    const rows = filteredChallans.flatMap((c) =>
      c.items.map((item) => ({
        challan: c.id, date: formatDate(c.date), buyer: c.buyerName,
        consignment: c.consignmentId, grade: item.grade, packets: item.packets,
        weight: item.weight, rate: item.rate, amount: item.amount, status: c.status,
      }))
    )

    const totalPackets = rows.reduce((s, r) => s + r.packets, 0)
    const totalWeight = rows.reduce((s, r) => s + r.weight, 0)
    const totalAmount = rows.reduce((s, r) => s + r.amount, 0)

    return (
      <div className="space-y-4">
        {renderReportHeader('reports.dailySales', 'reports.dailySalesDesc')}
        {renderFilterBar(['date', 'buyer', 'search'])}
        <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <div className="max-h-[520px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                    <TableHead className="text-white font-semibold text-xs">{t('reports.challan')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.date')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.buyer')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.consignment')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.grade')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.packets')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.weight')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.ratePerKg')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.amount')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r, i) => (
                    <TableRow key={`${r.challan}-${r.grade}-${i}`} className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}>
                      <TableCell className="font-medium text-amber-700 font-mono text-xs">{r.challan}</TableCell>
                      <TableCell className="text-xs">{r.date}</TableCell>
                      <TableCell className="text-sm">{r.buyer}</TableCell>
                      <TableCell className="text-xs font-mono">{r.consignment}</TableCell>
                      <TableCell><Badge variant="outline" className="text-xs border-amber-300 text-amber-800 bg-amber-50/50">{r.grade}</Badge></TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(r.packets)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(r.weight)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-xs">₹{r.rate.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-medium font-mono tabular-nums text-xs text-[#3D2B1F]">{formatINR(r.amount)}</TableCell>
                      <TableCell><Badge variant={r.status === 'Delivered' ? 'default' : 'secondary'} className="text-[10px]">{r.status === 'Delivered' ? t('reports.delivered') : t('reports.pendingStatus')}</Badge></TableCell>
                    </TableRow>
                  ))}
                  {rows.length === 0 && (
                    <TableRow><TableCell colSpan={10} className="text-center text-muted-foreground py-8">{t('reports.noData')}</TableCell></TableRow>
                  )}
                </TableBody>
                {rows.length > 0 && (
                  <TableFooter>
                    <TableRow className="font-bold bg-gradient-to-r from-amber-50/80 to-orange-50/60">
                      <TableCell colSpan={5} className="text-[#3D2B1F]">{t('reports.total')}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums">{formatNum(totalPackets)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums">{formatNum(totalWeight)}</TableCell>
                      <TableCell className="text-right" />
                      <TableCell className="text-right font-mono tabular-nums text-[#C4652A]">{formatINR(totalAmount)}</TableCell>
                      <TableCell />
                    </TableRow>
                  </TableFooter>
                )}
              </Table>
            </div>
          </CardContent>
        </Card>
        {rows.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {renderSummaryCard('reports.totalChallans', `${filteredChallans.length}`, 'text-amber-700')}
            {renderSummaryCard('reports.totalPackets', formatNum(totalPackets), 'text-orange-700')}
            {renderSummaryCard('reports.weightSold', `${formatNum(totalWeight)} kg`, 'text-emerald-700')}
            {renderSummaryCard('reports.totalSales', formatINR(totalAmount), 'text-emerald-700')}
          </div>
        )}
      </div>
    )
  }

  // ── 3. Supplier-wise Report ────────────────────────────
  const renderSupplierWiseReport = () => {
    const activeSuppliers = suppliers.filter(s => s.active)
    const filteredSuppliers = activeSuppliers.filter(s => searchQuery === '' || s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.place.toLowerCase().includes(searchQuery.toLowerCase()))
    const supplierData = filteredSuppliers.map(s => {
      const relatedConsignments = consignments.filter(c => c.supplierId === s.id)
      const totalPackets = relatedConsignments.reduce((sum, c) => sum + c.totalPackets, 0)
      const totalWeight = relatedConsignments.reduce((sum, c) => sum + c.totalReceivedWeight, 0)
      const totalWeightLoss = relatedConsignments.reduce((sum, c) => sum + c.totalWeightLoss, 0)
      const expectedValue = relatedConsignments.reduce((sum, c) => sum + c.expectedValue, 0)
      const totalExpenses = expenses.filter(e => relatedConsignments.some(c => c.id === e.consignmentId)).reduce((sum, e) => sum + e.amount, 0)
      const relatedChallans = challans.filter(ch => relatedConsignments.some(c => c.id === ch.consignmentId))
      const soldAmount = relatedChallans.reduce((sum, ch) => sum + ch.totalAmount, 0)
      return { id: s.id, name: s.name, place: s.place, commissionPct: s.commissionPct, consignmentCount: relatedConsignments.length, totalPackets, totalWeight, totalWeightLoss, expectedValue, totalExpenses, soldAmount, pendingStock: totalWeight - relatedChallans.reduce((sum, ch) => sum + ch.totalWeight, 0) }
    })
    const totals = { consignmentCount: supplierData.reduce((s, d) => s + d.consignmentCount, 0), totalPackets: supplierData.reduce((s, d) => s + d.totalPackets, 0), totalWeight: supplierData.reduce((s, d) => s + d.totalWeight, 0), totalWeightLoss: supplierData.reduce((s, d) => s + d.totalWeightLoss, 0), expectedValue: supplierData.reduce((s, d) => s + d.expectedValue, 0), totalExpenses: supplierData.reduce((s, d) => s + d.totalExpenses, 0), soldAmount: supplierData.reduce((s, d) => s + d.soldAmount, 0) }

    return (
      <div className="space-y-4">
        {renderReportHeader('reports.supplierWise', 'reports.supplierWiseDesc')}
        {renderFilterBar(['search'])}
        <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <div className="max-h-[520px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                    <TableHead className="text-white font-semibold text-xs">{t('reports.supplier')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.place')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.commissionPct')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center">{t('reports.consignment')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.packets')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.weight')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.loss')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.expectedValue')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.expenses')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.soldAmount')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.remainingStock')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {supplierData.map((d, i) => (
                    <TableRow key={d.id} className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}>
                      <TableCell className="font-medium text-amber-700 text-sm">{d.name}</TableCell>
                      <TableCell className="text-xs">{d.place}</TableCell>
                      <TableCell className="text-xs">{d.commissionPct}%</TableCell>
                      <TableCell className="text-center"><Badge variant="secondary" className="text-[10px]">{d.consignmentCount}</Badge></TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(d.totalPackets)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(d.totalWeight)}</TableCell>
                      <TableCell className="text-right text-red-600 font-mono tabular-nums text-xs">{formatNum(d.totalWeightLoss)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-xs">{formatINR(d.expectedValue)}</TableCell>
                      <TableCell className="text-right text-red-600 font-mono tabular-nums text-xs">{formatINR(d.totalExpenses)}</TableCell>
                      <TableCell className="text-right text-emerald-700 font-medium font-mono tabular-nums text-xs">{formatINR(d.soldAmount)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(d.pendingStock)} kg</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                {supplierData.length > 0 && (
                  <TableFooter>
                    <TableRow className="font-bold bg-gradient-to-r from-amber-50/80 to-orange-50/60">
                      <TableCell colSpan={3} className="text-[#3D2B1F]">{t('reports.total')}</TableCell>
                      <TableCell className="text-center">{totals.consignmentCount}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums">{formatNum(totals.totalPackets)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums">{formatNum(totals.totalWeight)}</TableCell>
                      <TableCell className="text-right text-red-600 font-mono tabular-nums">{formatNum(totals.totalWeightLoss)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums">{formatINR(totals.expectedValue)}</TableCell>
                      <TableCell className="text-right text-red-600 font-mono tabular-nums">{formatINR(totals.totalExpenses)}</TableCell>
                      <TableCell className="text-right text-emerald-700 font-mono tabular-nums">{formatINR(totals.soldAmount)}</TableCell>
                      <TableCell className="text-right" />
                    </TableRow>
                  </TableFooter>
                )}
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ── 4. Buyer-wise Report ───────────────────────────────
  const renderBuyerWiseReport = () => {
    const filteredBuyers = buyers.filter(b => searchQuery === '' || b.name.toLowerCase().includes(searchQuery.toLowerCase()) || b.shopName.toLowerCase().includes(searchQuery.toLowerCase()))
    const buyerData = filteredBuyers.map(b => {
      const relatedChallans = challans.filter(ch => ch.buyerId === b.id)
      const totalPackets = relatedChallans.reduce((sum, ch) => sum + ch.totalPackets, 0)
      const totalWeight = relatedChallans.reduce((sum, ch) => sum + ch.totalWeight, 0)
      const totalAmount = relatedChallans.reduce((sum, ch) => sum + ch.totalAmount, 0)
      return { id: b.id, name: b.name, shopName: b.shopName, marketArea: b.marketArea, creditLimit: b.creditLimit, challanCount: relatedChallans.length, totalPackets, totalWeight, totalAmount, avgRatePerKg: totalWeight > 0 ? totalAmount / totalWeight : 0, creditUtilization: b.creditLimit > 0 ? (totalAmount / b.creditLimit) * 100 : 0 }
    })
    const totals = { challanCount: buyerData.reduce((s, d) => s + d.challanCount, 0), totalPackets: buyerData.reduce((s, d) => s + d.totalPackets, 0), totalWeight: buyerData.reduce((s, d) => s + d.totalWeight, 0), totalAmount: buyerData.reduce((s, d) => s + d.totalAmount, 0) }

    return (
      <div className="space-y-4">
        {renderReportHeader('reports.buyerWise', 'reports.buyerWiseDesc')}
        {renderFilterBar(['search'])}
        <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <div className="max-h-[520px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                    <TableHead className="text-white font-semibold text-xs">{t('reports.buyer')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.shop')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.market')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center">{t('reports.challan')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.packets')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.weight')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.totalAmount')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.avgRatePerKg')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.creditLimit')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.utilizationPct')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {buyerData.map((d, i) => (
                    <TableRow key={d.id} className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}>
                      <TableCell className="font-medium text-amber-700 text-sm">{d.name}</TableCell>
                      <TableCell className="text-xs">{d.shopName}</TableCell>
                      <TableCell className="text-xs">{d.marketArea}</TableCell>
                      <TableCell className="text-center"><Badge variant="secondary" className="text-[10px]">{d.challanCount}</Badge></TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(d.totalPackets)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(d.totalWeight)}</TableCell>
                      <TableCell className="text-right font-medium text-emerald-700 font-mono tabular-nums text-xs">{formatINR(d.totalAmount)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-xs">₹{d.avgRatePerKg.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums text-xs">{formatINR(d.creditLimit)}</TableCell>
                      <TableCell className="text-right"><Badge variant={d.creditUtilization > 80 ? 'destructive' : d.creditUtilization > 50 ? 'secondary' : 'outline'} className="text-[10px]">{d.creditUtilization.toFixed(1)}%</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                {buyerData.length > 0 && (
                  <TableFooter>
                    <TableRow className="font-bold bg-gradient-to-r from-amber-50/80 to-orange-50/60">
                      <TableCell colSpan={3} className="text-[#3D2B1F]">{t('reports.total')}</TableCell>
                      <TableCell className="text-center">{totals.challanCount}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums">{formatNum(totals.totalPackets)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums">{formatNum(totals.totalWeight)}</TableCell>
                      <TableCell className="text-right text-emerald-700 font-mono tabular-nums">{formatINR(totals.totalAmount)}</TableCell>
                      <TableCell className="text-right font-mono tabular-nums">₹{(totals.totalWeight > 0 ? totals.totalAmount / totals.totalWeight : 0).toFixed(2)}</TableCell>
                      <TableCell colSpan={2} />
                    </TableRow>
                  </TableFooter>
                )}
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ── 5. Grade-wise Report ───────────────────────────────
  const renderGradeWiseReport = () => {
    const filteredStock = stockData.filter(s => filterGrade === 'all' || s.grade === filterGrade)
    const gradeSalesData = ['A', 'P', 'I', 'M', 'LA'].map(grade => {
      const soldWeight = challans.flatMap(c => c.items).filter(item => item.grade === grade).reduce((sum, item) => sum + item.weight, 0)
      const soldAmount = challans.flatMap(c => c.items).filter(item => item.grade === grade).reduce((sum, item) => sum + item.amount, 0)
      const soldPackets = challans.flatMap(c => c.items).filter(item => item.grade === grade).reduce((sum, item) => sum + item.packets, 0)
      return { grade, soldWeight, soldAmount, soldPackets }
    })
    const combinedData = filteredStock.map(s => {
      const sales = gradeSalesData.find(g => g.grade === s.grade)
      return { grade: s.grade, openingStock: s.openingStock, received: s.received, sold: s.sold, soldWeight: sales?.soldWeight || 0, soldAmount: sales?.soldAmount || 0, damaged: s.damaged, closingStock: s.closingStock, avgRate: sales && sales.soldWeight > 0 ? sales.soldAmount / sales.soldWeight : 0 }
    })
    const totals = { openingStock: combinedData.reduce((s, d) => s + d.openingStock, 0), received: combinedData.reduce((s, d) => s + d.received, 0), sold: combinedData.reduce((s, d) => s + d.sold, 0), soldWeight: combinedData.reduce((s, d) => s + d.soldWeight, 0), soldAmount: combinedData.reduce((s, d) => s + d.soldAmount, 0), damaged: combinedData.reduce((s, d) => s + d.damaged, 0), closingStock: combinedData.reduce((s, d) => s + d.closingStock, 0) }

    return (
      <div className="space-y-4">
        {renderReportHeader('reports.gradeWise', 'reports.gradeWiseDesc')}
        {renderFilterBar(['grade'])}
        <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                  <TableHead className="text-white font-semibold text-xs">{t('reports.grade')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.opening')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.received')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.sold')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.soldAmount')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.avgRate')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.damaged')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.closingStock')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {combinedData.map((d, i) => (
                  <TableRow key={d.grade} className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}>
                    <TableCell><Badge variant="outline" className="font-bold border-amber-300 text-amber-800 bg-amber-50/50">{d.grade}</Badge></TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(d.openingStock)}</TableCell>
                    <TableCell className="text-right text-emerald-700 font-mono tabular-nums text-xs">{formatNum(d.received)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(d.soldWeight)}</TableCell>
                    <TableCell className="text-right font-medium font-mono tabular-nums text-xs text-[#C4652A]">{formatINR(d.soldAmount)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs">₹{d.avgRate.toFixed(2)}</TableCell>
                    <TableCell className="text-right text-orange-600 font-mono tabular-nums text-xs">{formatNum(d.damaged)}</TableCell>
                    <TableCell className="text-right font-bold font-mono tabular-nums text-xs text-[#3D2B1F]">{formatNum(d.closingStock)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              {combinedData.length > 0 && (
                <TableFooter>
                  <TableRow className="font-bold bg-gradient-to-r from-amber-50/80 to-orange-50/60">
                    <TableCell className="text-[#3D2B1F]">{t('reports.total')}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums">{formatNum(totals.openingStock)}</TableCell>
                    <TableCell className="text-right text-emerald-700 font-mono tabular-nums">{formatNum(totals.received)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums">{formatNum(totals.soldWeight)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-[#C4652A]">{formatINR(totals.soldAmount)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums">₹{(totals.soldWeight > 0 ? totals.soldAmount / totals.soldWeight : 0).toFixed(2)}</TableCell>
                    <TableCell className="text-right text-orange-600 font-mono tabular-nums">{formatNum(totals.damaged)}</TableCell>
                    <TableCell className="text-right font-bold font-mono tabular-nums text-[#3D2B1F]">{formatNum(totals.closingStock)}</TableCell>
                  </TableRow>
                </TableFooter>
              )}
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ── 6. Consignment Profit ──────────────────────────────
  const renderConsignmentProfitReport = () => {
    const filteredCons = consignments.filter(c => {
      const matchSupplier = filterSupplier === 'all' || c.supplierId === filterSupplier
      const matchSearch = searchQuery === '' || c.id.toLowerCase().includes(searchQuery.toLowerCase()) || c.supplierName.toLowerCase().includes(searchQuery.toLowerCase())
      return matchSupplier && matchSearch
    })
    const data = filteredCons.map(c => {
      const conExpenses = expenses.filter(e => e.consignmentId === c.id).reduce((s, e) => s + e.amount, 0)
      const conChallans = challans.filter(ch => ch.consignmentId === c.id)
      const totalSales = conChallans.reduce((s, ch) => s + ch.totalAmount, 0)
      const commission = c.estimatedCommission
      const netProfit = totalSales - conExpenses - commission
      const profitPct = totalSales > 0 ? (netProfit / totalSales) * 100 : 0
      return { id: c.id, date: c.date, supplier: c.supplierName, expectedValue: c.expectedValue, totalSales, expenses: conExpenses, commission, netProfit, profitPct }
    })
    const totals = { expectedValue: data.reduce((s, d) => s + d.expectedValue, 0), totalSales: data.reduce((s, d) => s + d.totalSales, 0), expenses: data.reduce((s, d) => s + d.expenses, 0), commission: data.reduce((s, d) => s + d.commission, 0), netProfit: data.reduce((s, d) => s + d.netProfit, 0) }

    return (
      <div className="space-y-4">
        {renderReportHeader('reports.consignmentProfit', 'reports.consignmentProfitDesc')}
        {renderFilterBar(['supplier', 'search'])}
        <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                  <TableHead className="text-white font-semibold text-xs">{t('reports.consignment')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs">{t('reports.date')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs">{t('reports.supplier')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.expectedValue')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.soldAmount')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.expenses')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.commissionPct')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.netProfit')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.profitPct')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((d, i) => (
                  <TableRow key={d.id} className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}>
                    <TableCell className="font-mono font-semibold text-amber-700 text-xs">{d.id}</TableCell>
                    <TableCell className="text-xs">{formatDate(d.date)}</TableCell>
                    <TableCell className="text-sm">{d.supplier}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs">{formatINR(d.expectedValue)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs text-emerald-700">{formatINR(d.totalSales)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs text-red-600">{formatINR(d.expenses)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs">{formatINR(d.commission)}</TableCell>
                    <TableCell className={`text-right font-bold font-mono tabular-nums text-xs ${d.netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>{formatINR(d.netProfit)}</TableCell>
                    <TableCell className="text-right"><Badge variant={d.profitPct >= 10 ? 'default' : d.profitPct >= 0 ? 'secondary' : 'destructive'} className="text-[10px]">{d.profitPct.toFixed(1)}%</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
              {data.length > 0 && (
                <TableFooter>
                  <TableRow className="font-bold bg-gradient-to-r from-amber-50/80 to-orange-50/60">
                    <TableCell colSpan={3} className="text-[#3D2B1F]">{t('reports.total')}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums">{formatINR(totals.expectedValue)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-emerald-700">{formatINR(totals.totalSales)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-red-600">{formatINR(totals.expenses)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums">{formatINR(totals.commission)}</TableCell>
                    <TableCell className={`text-right font-mono tabular-nums ${totals.netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>{formatINR(totals.netProfit)}</TableCell>
                    <TableCell />
                  </TableRow>
                </TableFooter>
              )}
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ── 7. Expense Report ──────────────────────────────────
  const renderExpenseReport = () => {
    const filteredExpenses = expenses.filter(e => {
      const matchDate = e.date >= dateFrom && e.date <= dateTo
      const matchCon = filterSupplier === 'all' || consignments.find(c => c.id === e.consignmentId)?.supplierId === filterSupplier
      const matchSearch = searchQuery === '' || e.expenseType.toLowerCase().includes(searchQuery.toLowerCase()) || e.paidTo.toLowerCase().includes(searchQuery.toLowerCase())
      return matchDate && matchCon && matchSearch
    })
    const byCategory = {}
    filteredExpenses.forEach(e => { byCategory[e.expenseType] = (byCategory[e.expenseType] || 0) + e.amount })
    const categoryData = Object.entries(byCategory).sort((a, b) => b[1] - a[1])
    const totalAmount = filteredExpenses.reduce((s, e) => s + e.amount, 0)

    return (
      <div className="space-y-4">
        {renderReportHeader('reports.expenseReportTitle', 'reports.expenseReportDesc')}
        {renderFilterBar(['date', 'supplier', 'search'])}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="rounded-xl border border-amber-100/60 shadow-sm lg:col-span-2 overflow-hidden">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                    <TableHead className="text-white font-semibold text-xs">{t('reports.date')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.consignment')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.expenseType')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('reports.amount')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('reports.paidTo')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredExpenses.map((e, i) => (
                    <TableRow key={e.id} className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}>
                      <TableCell className="text-xs">{formatDate(e.date)}</TableCell>
                      <TableCell className="font-mono text-xs text-amber-700">{e.consignmentId}</TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px] border-amber-200 text-amber-800 bg-amber-50/50">{e.expenseType}</Badge></TableCell>
                      <TableCell className="text-right font-bold font-mono tabular-nums text-xs text-[#3D2B1F]">{formatINR(e.amount)}</TableCell>
                      <TableCell className="text-xs">{e.paidTo}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter>
                  <TableRow className="font-bold bg-gradient-to-r from-amber-50/80 to-orange-50/60">
                    <TableCell colSpan={3} className="text-[#3D2B1F]">{t('reports.total')}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-[#C4652A]">{formatINR(totalAmount)}</TableCell>
                    <TableCell />
                  </TableRow>
                </TableFooter>
              </Table>
            </CardContent>
          </Card>
          <Card className="rounded-xl border border-amber-100/60 shadow-sm">
            <CardHeader className="pb-3 border-b border-amber-100/40">
              <CardTitle className="text-sm text-[#3D2B1F]">{t('reports.byType')}</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              {categoryData.map(([type, amount]) => (
                <div key={type} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{type}</span>
                    <span className="font-bold font-mono tabular-nums text-[#3D2B1F]">{formatINR(amount)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted/50 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#CD853F] to-[#D4A03C]" style={{ width: `${(amount / totalAmount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ── 8. Commission Report ───────────────────────────────
  const renderCommissionReport = () => {
    const filteredCons = consignments.filter(c => {
      const matchDate = c.date >= dateFrom && c.date <= dateTo
      const matchSupplier = filterSupplier === 'all' || c.supplierId === filterSupplier
      return matchDate && matchSupplier
    })
    const data = filteredCons.map(c => {
      const supplier = suppliers.find(s => s.id === c.supplierId)
      const conChallans = challans.filter(ch => ch.consignmentId === c.id)
      const totalSales = conChallans.reduce((s, ch) => s + ch.totalAmount, 0)
      const commPct = supplier?.commissionPct || 5
      const commission = totalSales * (commPct / 100)
      return { id: c.id, date: c.date, supplier: c.supplierName, weight: c.totalReceivedWeight, totalSales, commPct, commission }
    })
    const totalSales = data.reduce((s, d) => s + d.totalSales, 0)
    const totalCommission = data.reduce((s, d) => s + d.commission, 0)

    return (
      <div className="space-y-4">
        {renderReportHeader('reports.commissionReportTitle', 'reports.commissionReportDesc')}
        {renderFilterBar(['date', 'supplier'])}
        <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                  <TableHead className="text-white font-semibold text-xs">{t('reports.consignment')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs">{t('reports.date')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs">{t('reports.supplier')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.weight')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.soldAmount')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.commissionPct')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.totalCommission')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((d, i) => (
                  <TableRow key={d.id} className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}>
                    <TableCell className="font-mono font-semibold text-amber-700 text-xs">{d.id}</TableCell>
                    <TableCell className="text-xs">{formatDate(d.date)}</TableCell>
                    <TableCell className="text-sm">{d.supplier}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(d.weight)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs text-emerald-700">{formatINR(d.totalSales)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs">{d.commPct}%</TableCell>
                    <TableCell className="text-right font-bold font-mono tabular-nums text-xs text-[#D4A03C]">{formatINR(d.commission)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              {data.length > 0 && (
                <TableFooter>
                  <TableRow className="font-bold bg-gradient-to-r from-amber-50/80 to-orange-50/60">
                    <TableCell colSpan={4} className="text-[#3D2B1F]">{t('reports.total')}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-emerald-700">{formatINR(totalSales)}</TableCell>
                    <TableCell />
                    <TableCell className="text-right font-mono tabular-nums text-[#D4A03C]">{formatINR(totalCommission)}</TableCell>
                  </TableRow>
                </TableFooter>
              )}
            </Table>
          </CardContent>
        </Card>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {renderSummaryCard('reports.totalSales', formatINR(totalSales), 'text-emerald-700')}
          {renderSummaryCard('reports.totalCommission', formatINR(totalCommission), 'text-[#D4A03C]')}
          {renderSummaryCard('reports.avgCommissionPct', totalSales > 0 ? `${((totalCommission / totalSales) * 100).toFixed(1)}%` : '0%', 'text-amber-700')}
          {renderSummaryCard('reports.consignment', `${data.length}`, 'text-orange-700')}
        </div>
      </div>
    )
  }

  // ── 9. Pending Stock Report ────────────────────────────
  const renderPendingStockReport = () => {
    const data = consignments.filter(c => c.status !== 'Fully Sold').map(c => {
      const conChallans = challans.filter(ch => ch.consignmentId === c.id)
      const soldWeight = conChallans.reduce((s, ch) => s + ch.totalWeight, 0)
      const daysSince = Math.floor((new Date('2026-05-11').getTime() - new Date(c.date).getTime()) / (1000 * 60 * 60 * 24))
      return { id: c.id, date: c.date, supplier: c.supplierName, received: c.totalReceivedWeight, sold: soldWeight, pending: c.totalReceivedWeight - soldWeight, daysSince, status: c.status }
    }).filter(d => d.pending > 0)
    const totalPending = data.reduce((s, d) => s + d.pending, 0)

    return (
      <div className="space-y-4">
        {renderReportHeader('reports.pendingStock', 'reports.pendingStockDesc')}
        {renderFilterBar(['search'])}
        <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                  <TableHead className="text-white font-semibold text-xs">{t('reports.consignment')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs">{t('reports.date')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs">{t('reports.supplier')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.received')} (kg)</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.sold')} (kg)</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.remainingStock')} (kg)</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.days')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs">{t('reports.status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((d, i) => (
                  <TableRow key={d.id} className={`${d.daysSince > 5 ? 'bg-red-50/30' : i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}`}>
                    <TableCell className="font-mono font-semibold text-amber-700 text-xs">{d.id}</TableCell>
                    <TableCell className="text-xs">{formatDate(d.date)}</TableCell>
                    <TableCell className="text-sm">{d.supplier}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(d.received)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs text-emerald-700">{formatNum(d.sold)}</TableCell>
                    <TableCell className="text-right font-bold font-mono tabular-nums text-xs text-[#C4652A]">{formatNum(d.pending)}</TableCell>
                    <TableCell className="text-right"><Badge variant={d.daysSince > 5 ? 'destructive' : d.daysSince > 3 ? 'secondary' : 'outline'} className="text-[10px]">{d.daysSince} {t('reports.day')}</Badge></TableCell>
                    <TableCell><Badge variant="outline" className="text-[10px] border-amber-300 text-amber-800 bg-amber-50/50">{d.status === 'Partially Sold' ? t('reports.partialSale') : t('reports.inStock')}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow className="font-bold bg-gradient-to-r from-amber-50/80 to-orange-50/60">
                  <TableCell colSpan={5} className="text-[#3D2B1F]">{t('reports.totalPending')}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-[#C4652A]">{formatNum(totalPending)} kg</TableCell>
                  <TableCell colSpan={2} />
                </TableRow>
              </TableFooter>
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ── 10. Damage/Loss Report ─────────────────────────────
  const renderDamageLossReport = () => {
    const data = consignments.map(c => {
      const totalWeightLoss = c.totalWeightLoss
      return { id: c.id, date: c.date, supplier: c.supplierName, sourceWeight: c.totalSourceWeight, receivedWeight: c.totalReceivedWeight, weightLoss: totalWeightLoss, lossPct: c.totalSourceWeight > 0 ? (totalWeightLoss / c.totalSourceWeight) * 100 : 0 }
    })
    const totalSource = data.reduce((s, d) => s + d.sourceWeight, 0)
    const totalLoss = data.reduce((s, d) => s + d.weightLoss, 0)

    return (
      <div className="space-y-4">
        {renderReportHeader('reports.damageLoss', 'reports.damageLossDesc')}
        {renderFilterBar(['search'])}
        <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                  <TableHead className="text-white font-semibold text-xs">{t('reports.consignment')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs">{t('reports.date')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs">{t('reports.supplier')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.sourceWeight')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.receivedWeight')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.loss')} (kg)</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.lossPct')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((d, i) => (
                  <TableRow key={d.id} className={`${d.lossPct > 2 ? 'bg-red-50/30' : i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}`}>
                    <TableCell className="font-mono font-semibold text-amber-700 text-xs">{d.id}</TableCell>
                    <TableCell className="text-xs">{formatDate(d.date)}</TableCell>
                    <TableCell className="text-sm">{d.supplier}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(d.sourceWeight)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(d.receivedWeight)}</TableCell>
                    <TableCell className="text-right font-bold font-mono tabular-nums text-xs text-red-600">{formatNum(d.weightLoss)}</TableCell>
                    <TableCell className="text-right"><Badge variant={d.lossPct > 2 ? 'destructive' : d.lossPct > 1 ? 'secondary' : 'outline'} className="text-[10px]">{d.lossPct.toFixed(2)}%</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow className="font-bold bg-gradient-to-r from-amber-50/80 to-orange-50/60">
                  <TableCell colSpan={3} className="text-[#3D2B1F]">{t('reports.total')}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums">{formatNum(totalSource)}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums">{formatNum(totalSource - totalLoss)}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-red-600">{formatNum(totalLoss)}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums">{totalSource > 0 ? ((totalLoss / totalSource) * 100).toFixed(2) : '0.00'}%</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ── 11. Vehicle/Lorry Report ───────────────────────────
  const renderVehicleReport = () => {
    const data = vehicles.map(v => {
      const relatedCons = consignments.filter(c => c.lorryNo === v.number)
      const relatedChallans = challans.filter(ch => ch.vehicleNo === v.number)
      const totalInward = relatedCons.reduce((s, c) => s + c.totalReceivedWeight, 0)
      const totalOutward = relatedChallans.reduce((s, ch) => s + ch.totalWeight, 0)
      const transportExpenses = expenses.filter(e => relatedCons.some(c => c.id === e.consignmentId) && (e.expenseType === 'Transport' || e.expenseType === 'Railway Freight')).reduce((s, e) => s + e.amount, 0)
      return { id: v.id, number: v.number, driver: v.driverName, transport: v.transportName, inward: relatedCons.length, outward: relatedChallans.length, totalInward, totalOutward, transportCost: transportExpenses }
    })
    const totalInward = data.reduce((s, d) => s + d.totalInward, 0)
    const totalOutward = data.reduce((s, d) => s + d.totalOutward, 0)
    const totalCost = data.reduce((s, d) => s + d.transportCost, 0)

    return (
      <div className="space-y-4">
        {renderReportHeader('reports.vehicleLorry', 'reports.vehicleLorryDesc')}
        {renderFilterBar(['vehicle'])}
        <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                  <TableHead className="text-white font-semibold text-xs">{t('reports.vehicleNo')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs">{t('reports.driver')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs">{t('reports.transport')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-center">{t('reports.inwardTrips')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-center">{t('reports.outwardTrips')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.inwardWeight')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.outwardWeight')}</TableHead>
                  <TableHead className="text-white font-semibold text-xs text-right">{t('reports.transportCost')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((d, i) => (
                  <TableRow key={d.id} className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}>
                    <TableCell className="font-mono font-semibold text-amber-700 text-sm">{d.number}</TableCell>
                    <TableCell className="text-xs">{d.driver}</TableCell>
                    <TableCell className="text-xs">{d.transport}</TableCell>
                    <TableCell className="text-center"><Badge variant="secondary" className="text-[10px]">{d.inward}</Badge></TableCell>
                    <TableCell className="text-center"><Badge variant="secondary" className="text-[10px]">{d.outward}</Badge></TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs text-emerald-700">{formatNum(d.totalInward)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs">{formatNum(d.totalOutward)}</TableCell>
                    <TableCell className="text-right font-bold font-mono tabular-nums text-xs text-red-600">{formatINR(d.transportCost)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow className="font-bold bg-gradient-to-r from-amber-50/80 to-orange-50/60">
                  <TableCell colSpan={5} className="text-[#3D2B1F]">{t('reports.total')}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-emerald-700">{formatNum(totalInward)}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums">{formatNum(totalOutward)}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-red-600">{formatINR(totalCost)}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ── 12. Ledger Report ──────────────────────────────────
  const renderLedgerReport = () => {
    const selectedParties = ledgerPartyType === 'supplier'
      ? suppliers.filter(s => s.active && (ledgerPartyId === 'all' || s.id === ledgerPartyId))
      : buyers.filter(b => ledgerPartyId === 'all' || b.id === ledgerPartyId)

    const getPartyLedger = (partyId, partyName, type) => {
      const entries = []
      let runningBalance = 0

      if (type === 'supplier') {
        const relatedConsignments = consignments
          .filter(c => c.supplierId === partyId && c.date >= dateFrom && c.date <= dateTo)
          .sort((a, b) => a.date.localeCompare(b.date))

        for (const c of relatedConsignments) {
          runningBalance -= c.expectedValue
          entries.push({
            date: formatDate(c.date),
            sortDate: c.date,
            particulars: `${t('reports.consignmentReceived')} - ${c.id} (${c.totalPackets} pkt, ${c.totalReceivedWeight} kg)`,
            voucherType: t('reports.consignmentReceived'),
            debit: 0,
            credit: c.expectedValue,
            balance: Math.abs(runningBalance),
            balanceType: runningBalance >= 0 ? 'Dr' : 'Cr',
            refId: c.id,
          })

          const consignmentExpenses = expenses.filter(e => e.consignmentId === c.id)
          for (const e of consignmentExpenses) {
            runningBalance += e.amount
            entries.push({
              date: formatDate(e.date),
              sortDate: e.date,
              particulars: `${e.expenseType} - ${e.paidTo} (${c.id})`,
              voucherType: t('reports.expenses'),
              debit: e.amount,
              credit: 0,
              balance: Math.abs(runningBalance),
              balanceType: runningBalance >= 0 ? 'Dr' : 'Cr',
              refId: e.id,
            })
          }

          const commissionAmt = Math.round(c.expectedValue * (c.estimatedCommission > 0 ? (suppliers.find(s => s.id === partyId)?.commissionPct || 5) / 100 : 0.05))
          if (commissionAmt > 0) {
            runningBalance += commissionAmt
            entries.push({
              date: formatDate(c.date),
              sortDate: c.date,
              particulars: `${t('reports.commissionDeduction')} - ${c.id} (${suppliers.find(s => s.id === partyId)?.commissionPct || 5}%)`,
              voucherType: t('reports.commissionDeduction'),
              debit: commissionAmt,
              credit: 0,
              balance: Math.abs(runningBalance),
              balanceType: runningBalance >= 0 ? 'Dr' : 'Cr',
              refId: c.id,
            })
          }
        }
      } else {
        const relatedChallans = challans
          .filter(ch => ch.buyerId === partyId && ch.date >= dateFrom && ch.date <= dateTo)
          .sort((a, b) => a.date.localeCompare(b.date))

        for (const ch of relatedChallans) {
          runningBalance += ch.totalAmount
          entries.push({
            date: formatDate(ch.date),
            sortDate: ch.date,
            particulars: `${t('reports.saleChallan')} - ${ch.id} (${ch.totalPackets} pkt, ${ch.totalWeight} kg)`,
            voucherType: t('reports.saleChallan'),
            debit: ch.totalAmount,
            credit: 0,
            balance: Math.abs(runningBalance),
            balanceType: runningBalance >= 0 ? 'Dr' : 'Cr',
            refId: ch.id,
          })
        }
      }

      entries.sort((a, b) => a.sortDate.localeCompare(b.sortDate))

      let rb = 0
      for (const entry of entries) {
        rb = rb + entry.debit - entry.credit
        entry.balance = Math.abs(rb)
        entry.balanceType = rb >= 0 ? 'Dr' : 'Cr'
      }

      return { entries, finalBalance: runningBalance, partyName }
    }

    const allLedgers = selectedParties.map(p =>
      getPartyLedger(p.id, p.name, ledgerPartyType)
    )

    const totalDebit = allLedgers.flatMap(l => l.entries).reduce((s, e) => s + e.debit, 0)
    const totalCredit = allLedgers.flatMap(l => l.entries).reduce((s, e) => s + e.credit, 0)
    const netBalance = totalDebit - totalCredit

    return (
      <div className="space-y-4">
        {renderReportHeader('reports.ledger', 'reports.ledgerDesc')}

        {/* Ledger-specific filters */}
        <Card className="rounded-xl border border-amber-100/60 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="space-y-1.5">
                <Label className="text-[11px] font-medium text-muted-foreground">{t('reports.partyType')}</Label>
                <Select value={ledgerPartyType} onValueChange={(v) => { setLedgerPartyType(v); setLedgerPartyId('all') }}>
                  <SelectTrigger className="h-9 w-[180px] border-amber-200/60">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="supplier">{t('reports.supplier')}</SelectItem>
                    <SelectItem value="buyer">{t('reports.buyer')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] font-medium text-muted-foreground">{ledgerPartyType === 'supplier' ? t('reports.supplier') : t('reports.buyer')}</Label>
                <Select value={ledgerPartyId} onValueChange={setLedgerPartyId}>
                  <SelectTrigger className="h-9 w-[200px] border-amber-200/60">
                    <SelectValue placeholder={t('common.all')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('common.all')}</SelectItem>
                    {selectedParties.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] font-medium text-muted-foreground">{t('reports.from')}</Label>
                <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-9 w-[150px] border-amber-200/60" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] font-medium text-muted-foreground">{t('reports.to')}</Label>
                <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="h-9 w-[150px] border-amber-200/60" />
              </div>
              <div className="flex-1 min-w-[200px] space-y-1.5">
                <Label className="text-[11px] font-medium text-muted-foreground">{t('reports.search')}</Label>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                  <Input placeholder={t('reports.search') + '...'} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 h-9 border-amber-200/60 focus-visible:ring-[#C4652A]/30" />
                </div>
              </div>
              <Button variant="ghost" size="sm" className="h-9 gap-1 text-muted-foreground hover:bg-amber-50" onClick={() => { setLedgerPartyId('all'); setSearchQuery(''); }}>
                <X className="size-3.5" /> {t('reports.reset')}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Ledger tables per party */}
        {allLedgers.map((ledger) => {
          const filteredEntries = ledger.entries.filter(e =>
            searchQuery === '' ||
            e.particulars.toLowerCase().includes(searchQuery.toLowerCase()) ||
            e.voucherType.toLowerCase().includes(searchQuery.toLowerCase()) ||
            e.refId.toLowerCase().includes(searchQuery.toLowerCase())
          )
          const partyDebit = filteredEntries.reduce((s, e) => s + e.debit, 0)
          const partyCredit = filteredEntries.reduce((s, e) => s + e.credit, 0)

          return (
            <Card key={ledger.partyName} className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] py-3 px-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-white/15">
                      {ledgerPartyType === 'supplier' ? <Users className="size-4 text-white" /> : <UserCheck className="size-4 text-white" />}
                    </div>
                    <div>
                      <CardTitle className="text-white text-sm font-bold">{ledger.partyName}</CardTitle>
                      <p className="text-white/60 text-[11px]">{ledgerPartyType === 'supplier' ? t('reports.supplierAccount') : t('reports.buyerAccount')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-white text-xs">
                    <div className="text-right">
                      <p className="text-white/60 text-[10px]">{t('reports.debit')}</p>
                      <p className="font-mono font-bold">{formatINR(partyDebit)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white/60 text-[10px]">{t('reports.credit')}</p>
                      <p className="font-mono font-bold">{formatINR(partyCredit)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white/60 text-[10px]">{t('reports.balance')}</p>
                      <p className={`font-mono font-bold ${partyDebit - partyCredit >= 0 ? 'text-amber-300' : 'text-emerald-300'}`}>
                        {formatINR(Math.abs(partyDebit - partyCredit))} {partyDebit - partyCredit >= 0 ? 'Dr' : 'Cr'}
                      </p>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-[400px] overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-amber-50/80 hover:bg-amber-50/80">
                        <TableHead className="text-[#3D2B1F] font-semibold text-xs">{t('reports.date')}</TableHead>
                        <TableHead className="text-[#3D2B1F] font-semibold text-xs">{t('reports.particulars')}</TableHead>
                        <TableHead className="text-[#3D2B1F] font-semibold text-xs">{t('reports.voucher')}</TableHead>
                        <TableHead className="text-[#3D2B1F] font-semibold text-xs text-right">{t('reports.debit')}</TableHead>
                        <TableHead className="text-[#3D2B1F] font-semibold text-xs text-right">{t('reports.credit')}</TableHead>
                        <TableHead className="text-[#3D2B1F] font-semibold text-xs text-right">{t('reports.balance')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredEntries.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground py-8">{t('reports.noTransactions')}</TableCell>
                        </TableRow>
                      )}
                      {filteredEntries.map((entry, i) => (
                        <TableRow key={`${ledger.partyName}-${i}`} className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}>
                          <TableCell className="text-xs font-mono">{entry.date}</TableCell>
                          <TableCell className="text-xs max-w-[280px]">
                            <span className="text-[#3D2B1F]">{entry.particulars}</span>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={`text-[10px] ${
                                entry.voucherType === t('reports.consignmentReceived') ? 'border-blue-300 text-blue-700 bg-blue-50/50' :
                                entry.voucherType === t('reports.saleChallan') ? 'border-emerald-300 text-emerald-700 bg-emerald-50/50' :
                                entry.voucherType === t('reports.expenses') ? 'border-red-300 text-red-700 bg-red-50/50' :
                                entry.voucherType === t('reports.commissionDeduction') ? 'border-amber-300 text-amber-700 bg-amber-50/50' :
                                'border-gray-300 text-gray-700 bg-gray-50/50'
                              }`}
                            >
                              {entry.voucherType}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums text-xs">
                            {entry.debit > 0 ? <span className="text-[#C4652A] font-medium">{formatINR(entry.debit)}</span> : <span className="text-muted-foreground">-</span>}
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums text-xs">
                            {entry.credit > 0 ? <span className="text-emerald-700 font-medium">{formatINR(entry.credit)}</span> : <span className="text-muted-foreground">-</span>}
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums text-xs font-medium">
                            <span className={entry.balanceType === 'Dr' ? 'text-[#C4652A]' : 'text-emerald-700'}>
                              {formatINR(entry.balance)} {entry.balanceType}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                    {filteredEntries.length > 0 && (
                      <TableFooter>
                        <TableRow className="font-bold bg-gradient-to-r from-amber-50/80 to-orange-50/60">
                          <TableCell colSpan={3} className="text-[#3D2B1F]">{t('reports.total')}</TableCell>
                          <TableCell className="text-right font-mono tabular-nums text-[#C4652A]">{formatINR(partyDebit)}</TableCell>
                          <TableCell className="text-right font-mono tabular-nums text-emerald-700">{formatINR(partyCredit)}</TableCell>
                          <TableCell className="text-right font-mono tabular-nums">
                            <span className={partyDebit - partyCredit >= 0 ? 'text-[#C4652A]' : 'text-emerald-700'}>
                              {formatINR(Math.abs(partyDebit - partyCredit))} {partyDebit - partyCredit >= 0 ? 'Dr' : 'Cr'}
                            </span>
                          </TableCell>
                        </TableRow>
                      </TableFooter>
                    )}
                  </Table>
                </div>
              </CardContent>
            </Card>
          )
        })}

        {/* Overall Summary */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {renderSummaryCard('reports.totalDebit', formatINR(totalDebit), 'text-[#C4652A]')}
          {renderSummaryCard('reports.totalCredit', formatINR(totalCredit), 'text-emerald-700')}
          {renderSummaryCard(
            'reports.netBalance',
            `${formatINR(Math.abs(netBalance))} ${netBalance >= 0 ? 'Dr' : 'Cr'}`,
            netBalance >= 0 ? 'text-[#C4652A]' : 'text-emerald-700'
          )}
          {renderSummaryCard('reports.parties', `${selectedParties.length}`, 'text-amber-700')}
        </div>
      </div>
    )
  }

  // ── Report Router ────────────────────────────────────────
  const reportRenderers = {
    'daily-inward': renderDailyInwardReport,
    'daily-sales': renderDailySalesReport,
    'supplier-wise': renderSupplierWiseReport,
    'buyer-wise': renderBuyerWiseReport,
    'grade-wise': renderGradeWiseReport,
    'consignment-profit': renderConsignmentProfitReport,
    'expense': renderExpenseReport,
    'commission': renderCommissionReport,
    'pending-stock': renderPendingStockReport,
    'damage-loss': renderDamageLossReport,
    'vehicle-lorry': renderVehicleReport,
    'ledger': renderLedgerReport,
  }

  return selectedReport ? reportRenderers[selectedReport]() : null
}
