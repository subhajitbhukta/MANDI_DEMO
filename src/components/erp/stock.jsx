
import React, { useState, useMemo } from 'react'
import {
  Warehouse, Package, AlertTriangle, TrendingUp, TrendingDown,
  Search, Filter, ArrowUpRight, ArrowDownRight, Minus,
  BarChart3, Clock,
} from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'

import { stockData, godowns, consignments, challans, grades } from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'
import { useTranslation } from '@/lib/i18n/use-translation'

// ── Helpers ────────────────────────────────────────────────────────────────

const formatINR = (n) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })

const formatNum = (n) =>
  n.toLocaleString('en-IN', { maximumFractionDigits: 2 })

const gradeRateMap = { A: 18, P: 14, I: 10, M: 8, LA: 12 }

const agingData = {
  A: { zeroTo3: 9200, threeTo7: 5800, sevenPlus: 2400 },
  P: { zeroTo3: 4500, threeTo7: 2800, sevenPlus: 1250 },
  I: { zeroTo3: 2100, threeTo7: 1350, sevenPlus: 700 },
  M: { zeroTo3: 2000, threeTo7: 1200, sevenPlus: 620 },
  LA: { zeroTo3: 700, threeTo7: 400, sevenPlus: 150 },
}

const godownGradeBreakdown = {
  GD1: [
    { grade: 'A', stock: 8500, packets: 170 }, { grade: 'P', stock: 6200, packets: 130 },
    { grade: 'I', stock: 4300, packets: 108 }, { grade: 'M', stock: 2800, packets: 70 },
    { grade: 'LA', stock: 1200, packets: 30 },
  ],
  GD2: [
    { grade: 'P', stock: 5800, packets: 120 }, { grade: 'A', stock: 4200, packets: 84 },
    { grade: 'I', stock: 3100, packets: 78 }, { grade: 'M', stock: 2500, packets: 62 },
  ],
  GD3: [
    { grade: 'A', stock: 4700, packets: 94 }, { grade: 'LA', stock: 800, packets: 20 },
    { grade: 'P', stock: 1500, packets: 30 }, { grade: 'I', stock: 1000, packets: 25 },
  ],
  GD4: [
    { grade: 'M', stock: 2200, packets: 55 }, { grade: 'LA', stock: 1500, packets: 38 },
    { grade: 'A', stock: 1000, packets: 20 }, { grade: 'P', stock: 800, packets: 16 },
  ],
}

// ── Consignment Stock Helpers ──────────────────────────────────────────────

function buildConsignmentStock() {
  const rows = []
  for (const con of consignments) {
    for (const g of con.grades) {
      const soldWeight = challans
        .filter((ch) => ch.consignmentId === con.id)
        .reduce((sum, ch) => {
          const item = ch.items.find((it) => it.grade === g.grade)
          return sum + (item ? item.weight : 0)
        }, 0)
      const remaining = g.receivedWeight - soldWeight
      const salePct = g.receivedWeight > 0 ? (soldWeight / g.receivedWeight) * 100 : 0
      let status = 'In Stock'
      if (salePct >= 99.5) status = 'Fully Sold'
      else if (salePct > 0) status = 'Partially Sold'
      rows.push({ consignmentId: con.id, supplierName: con.supplierName, grade: g.grade, received: g.receivedWeight, sold: soldWeight, remaining: Math.max(remaining, 0), salePct, status })
    }
  }
  return rows
}

function buildGradeChartData() {
  return stockData.map((s) => ({
    grade: s.grade,
    closingStock: s.closingStock,
    stockValue: s.closingStock * (gradeRateMap[s.grade] || 0),
  }))
}

// ── Bilingual Status Badge ─────────────────────────────────────────────────

function StatusBadge({ status, t }) {
  const statusLabels = {
    'Fully Sold': t('stock.liveStock'),
    'Partially Sold': t('stock.consignmentStock'),
    'In Stock': t('stock.godownStock'),
  }
  const statusClasses = {
    'Fully Sold': 'bg-green-100 text-green-800 hover:bg-green-100 border-green-300',
    'Partially Sold': 'bg-amber-100 text-amber-800 hover:bg-amber-100 border-amber-300',
    'In Stock': 'bg-sky-100 text-sky-800 hover:bg-sky-100 border-sky-300',
  }
  return <Badge variant="outline" className={`text-[10px] font-medium ${statusClasses[status] || ''}`}>{statusLabels[status] || status}</Badge>
}

// ── Custom Recharts Tooltip ────────────────────────────────────────────────

function GradeChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="rounded-xl border border-amber-200/60 bg-background p-3 shadow-lg">
      <p className="text-sm font-semibold text-[#3D2B1F] mb-1">{t('challan.grade')} {label}</p>
      {payload.map((entry, idx) => (
        <p key={idx} className="text-xs" style={{ color: entry.color }}>
          {entry.name === 'closingStock' ? t('stock.closingStock') : t('stock.stockValue')}:{' '}
          {entry.name === 'closingStock' ? `${formatNum(entry.value)} kg` : formatINR(entry.value)}
        </p>
      ))}
    </div>
  )
}

// ── Grade Hindi Names ──────────────────────────────────────────────────────

const gradeHindiMap = Object.fromEntries(
  grades.map((g) => [g.name, g.hindiName])
)

// ── Main Component ─────────────────────────────────────────────────────────

export default function StockManagement() {
  const { searchQuery } = useAppStore()
  const t = useTranslation()

  // ── Live Stock Filters ──────────────────────────────────────────────────
  const [liveGradeFilter, setLiveGradeFilter] = useState('all')
  const [liveSupplierFilter, setLiveSupplierFilter] = useState('all')
  const [liveGodownFilter, setLiveGodownFilter] = useState('all')
  const [liveDateFrom, setLiveDateFrom] = useState('')
  const [liveDateTo, setLiveDateTo] = useState('')

  // ── Consignment Filter ──────────────────────────────────────────────────
  const [conSearch, setConSearch] = useState('')

  // ── Derived data ────────────────────────────────────────────────────────
  const consignmentStockRows = useMemo(() => buildConsignmentStock(), [])
  const gradeChartData = useMemo(() => buildGradeChartData(), [])

  // ── Summary cards data ──────────────────────────────────────────────────
  const totalClosingStock = stockData.reduce((s, r) => s + r.closingStock, 0)
  const totalStockValue = stockData.reduce(
    (s, r) => s + r.closingStock * (gradeRateMap[r.grade] || 0), 0
  )
  const lowStockItems = stockData.filter((r) => r.closingStock < 4000).length
  const totalDamaged = stockData.reduce((s, r) => s + r.damaged, 0)

  // ── Filtered Live Stock ─────────────────────────────────────────────────
  const filteredLiveStock = useMemo(() => {
    let data = stockData
    if (liveGradeFilter !== 'all') data = data.filter((r) => r.grade === liveGradeFilter)
    return data
  }, [liveGradeFilter])

  // ── Filtered Consignment Stock ──────────────────────────────────────────
  const filteredConStock = useMemo(() => {
    if (!conSearch.trim()) return consignmentStockRows
    const q = conSearch.toLowerCase()
    return consignmentStockRows.filter(
      (r) => r.consignmentId.toLowerCase().includes(q) || r.supplierName.toLowerCase().includes(q) || r.grade.toLowerCase().includes(q)
    )
  }, [consignmentStockRows, conSearch])

  // ── Godown status helper ────────────────────────────────────────────────
  const getGodownStatus = (g) => {
    const pct = (g.currentStock / g.capacity) * 100
    if (pct >= 90) return { label: t('stock.noStockData'), color: 'text-red-600' }
    if (pct >= 60) return { label: t('stock.stockSummary'), color: 'text-amber-700' }
    return { label: t('stock.availableBags'), color: 'text-green-600' }
  }

  // ── Godown capacity bar gradient class ──────────────────────────────────
  const getCapacityBarClass = (pct) => {
    if (pct >= 90) return '[&>[data-slot=progress-indicator]]:bg-gradient-to-r [&>[data-slot=progress-indicator]]:from-red-400 [&>[data-slot=progress-indicator]]:to-red-600'
    if (pct >= 60) return '[&>[data-slot=progress-indicator]]:bg-gradient-to-r [&>[data-slot=progress-indicator]]:from-[#D4A03C] [&>[data-slot=progress-indicator]]:to-[#C4652A]'
    return '[&>[data-slot=progress-indicator]]:bg-gradient-to-r [&>[data-slot=progress-indicator]]:from-[#6B8E23] [&>[data-slot=progress-indicator]]:to-[#CD853F]'
  }

  // ── Grade trend indicator ───────────────────────────────────────────────
  const gradeTrend = { A: 'up', P: 'down', I: 'up', M: 'stable', LA: 'down' }

  // ── Grade description ───────────────────────────────────────────────────
  const gradeDescMap = Object.fromEntries(
    grades.map((g) => [g.name, g.description])
  )

  // ── Chart bar colors ────────────────────────────────────────────────────
  const barColors = ['#C4652A', '#D4A03C', '#6B8E23', '#CD853F', '#8B4513']

  // ────────────────────────────────────────────────────────────────────────
  // RENDER
  // ────────────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#6B8E23] to-[#CD853F] shadow-lg shadow-[#6B8E23]/20">
            <Warehouse className="size-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {t('stock.title')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t('app.companyName')} &mdash; {t('stock.stockReport')}
            </p>
          </div>
        </div>
        <Badge variant="outline" className="w-fit gap-1.5 text-xs border-amber-200 text-amber-800 bg-amber-50/50 px-3 py-1.5">
          <span className="size-2 rounded-full bg-[#6B8E23] animate-pulse" />
          {t('stock.liveStock')}
        </Badge>
      </div>

      {/* ── Summary Cards ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="rounded-xl border border-amber-100/60 shadow-sm bg-gradient-to-br from-amber-50/60 to-orange-50/40 hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-amber-200/60">
                <Package className="size-5 text-amber-700" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">{t('stock.title')} - {t('common.total')}</p>
                <p className="text-xl font-bold font-mono tabular-nums text-amber-800">
                  {formatNum(totalClosingStock)}{' '}
                  <span className="text-sm font-normal text-muted-foreground">kg</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-amber-100/60 shadow-sm bg-gradient-to-br from-emerald-50/40 to-green-50/30 hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200/60">
                <TrendingUp className="size-5 text-emerald-700" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">{t('stock.stockValue')}</p>
                <p className="text-xl font-bold font-mono tabular-nums text-emerald-700">
                  {formatINR(totalStockValue)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-amber-100/60 shadow-sm bg-gradient-to-br from-orange-50/40 to-amber-50/30 hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-100 to-orange-200/60">
                <AlertTriangle className="size-5 text-orange-600" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">{t('stock.noStockData')}</p>
                <p className="text-xl font-bold font-mono tabular-nums text-orange-600">
                  {lowStockItems}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-amber-100/60 shadow-sm bg-gradient-to-br from-red-50/40 to-rose-50/30 hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-100 to-red-200/60">
                <TrendingDown className="size-5 text-red-600" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">{t('stock.stockOut')}</p>
                <p className="text-xl font-bold font-mono tabular-nums text-red-600">
                  {formatNum(totalDamaged)}{' '}
                  <span className="text-sm font-normal text-muted-foreground">kg</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Tabs ────────────────────────────────────────────────────────── */}
      <Tabs defaultValue="live-stock" className="space-y-4">
        <TabsList className="bg-amber-50/60 border border-amber-100/60 p-1 grid w-full grid-cols-4 h-auto">
          <TabsTrigger value="live-stock" className="text-[10px] sm:text-xs py-2 gap-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#3D2B1F] data-[state=active]:to-[#8B4513] data-[state=active]:text-white data-[state=active]:shadow-md rounded-md">
            <Package className="size-3.5" />
            {t('stock.liveStock')}
          </TabsTrigger>
          <TabsTrigger value="consignment-stock" className="text-[10px] sm:text-xs py-2 gap-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#3D2B1F] data-[state=active]:to-[#8B4513] data-[state=active]:text-white data-[state=active]:shadow-md rounded-md">
            <Warehouse className="size-3.5" />
            {t('stock.consignmentStock')}
          </TabsTrigger>
          <TabsTrigger value="godown-stock" className="text-[10px] sm:text-xs py-2 gap-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#3D2B1F] data-[state=active]:to-[#8B4513] data-[state=active]:text-white data-[state=active]:shadow-md rounded-md">
            <Warehouse className="size-3.5" />
            {t('stock.godownStock')}
          </TabsTrigger>
          <TabsTrigger value="grade-stock" className="text-[10px] sm:text-xs py-2 gap-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#3D2B1F] data-[state=active]:to-[#8B4513] data-[state=active]:text-white data-[state=active]:shadow-md rounded-md">
            <BarChart3 className="size-3.5" />
            {t('stock.gradeWiseStock')}
          </TabsTrigger>
        </TabsList>

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 1 — Live Stock Report
            ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="live-stock" className="space-y-4">
          {/* Filters */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Filter className="size-4 text-[#8B4513]" />
                <span className="text-sm font-semibold text-[#3D2B1F]">{t('common.filter')}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 items-end">
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('challan.grade')}</Label>
                  <Select value={liveGradeFilter} onValueChange={setLiveGradeFilter}>
                    <SelectTrigger className="h-9 border-amber-200/60 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('common.all')} {t('challan.grade')}</SelectItem>
                      {grades.map((g) => (
                        <SelectItem key={g.id} value={g.name}>{g.name} ({g.hindiName})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('challan.supplier')}</Label>
                  <Select value={liveSupplierFilter} onValueChange={setLiveSupplierFilter}>
                    <SelectTrigger className="h-9 border-amber-200/60 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('common.all')}</SelectItem>
                      {consignments.map((c) => (
                        <SelectItem key={c.supplierId} value={c.supplierId}>{c.supplierName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('challan.godown')}</Label>
                  <Select value={liveGodownFilter} onValueChange={setLiveGodownFilter}>
                    <SelectTrigger className="h-9 border-amber-200/60 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('common.all')} {t('challan.godown')}</SelectItem>
                      {godowns.map((g) => (<SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('common.from')}</Label>
                  <Input type="date" value={liveDateFrom} onChange={(e) => setLiveDateFrom(e.target.value)} className="h-9 border-amber-200/60 text-sm" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('common.to')}</Label>
                  <Input type="date" value={liveDateTo} onChange={(e) => setLiveDateTo(e.target.value)} className="h-9 border-amber-200/60 text-sm" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Live Stock Table */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
            <CardHeader className="pb-3 bg-gradient-to-r from-amber-50/40 to-orange-50/20 border-b border-amber-100/40">
              <CardTitle className="text-base flex items-center gap-2">
                <Package className="size-4 text-[#C4652A]" />
                {t('stock.liveStock')} {t('stock.stockReport')}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-2 sm:px-4 pb-4 pt-4">
              <div className="overflow-x-auto rounded-lg border border-amber-200/40">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                      <TableHead className="text-white font-semibold text-xs">{t('challan.grade')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">{t('stock.openingStock')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">{t('stock.stockIn')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">{t('stock.soldBags')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">{t('stock.stockOut')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">{t('stock.closingStock')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">{t('stock.stockValue')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLiveStock.map((row, idx) => {
                      const stockValue = row.closingStock * (gradeRateMap[row.grade] || 0)
                      const isLow = row.closingStock < 4000
                      return (
                        <TableRow key={row.grade} className={`${isLow ? 'bg-orange-50/50' : idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'} hover:bg-amber-50/40 transition-colors`}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs font-semibold border-amber-300 text-amber-800 bg-amber-50/50">
                                {row.grade} <span className="opacity-70">({gradeHindiMap[row.grade]})</span>
                              </Badge>
                              {isLow && <AlertTriangle className="size-3.5 text-orange-500" />}
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums">{formatNum(row.openingStock)}</TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums text-green-700 font-medium">{formatNum(row.received)}</TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums text-red-600 font-medium">{formatNum(row.sold)}</TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums text-orange-600">{formatNum(row.damaged)}</TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums font-bold text-[#3D2B1F]">{formatNum(row.closingStock)}</TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums font-bold text-[#C4652A]">{formatINR(stockValue)}</TableCell>
                        </TableRow>
                      )
                    })}
                    {/* Total Row */}
                    <TableRow className="bg-gradient-to-r from-amber-50/80 to-orange-50/60 font-bold">
                      <TableCell className="text-sm font-bold text-[#3D2B1F]">{t('common.total')}</TableCell>
                      <TableCell className="text-right text-sm font-mono tabular-nums font-bold">{formatNum(filteredLiveStock.reduce((s, r) => s + r.openingStock, 0))}</TableCell>
                      <TableCell className="text-right text-sm font-mono tabular-nums font-bold text-green-700">{formatNum(filteredLiveStock.reduce((s, r) => s + r.received, 0))}</TableCell>
                      <TableCell className="text-right text-sm font-mono tabular-nums font-bold text-red-600">{formatNum(filteredLiveStock.reduce((s, r) => s + r.sold, 0))}</TableCell>
                      <TableCell className="text-right text-sm font-mono tabular-nums font-bold text-orange-600">{formatNum(filteredLiveStock.reduce((s, r) => s + r.damaged, 0))}</TableCell>
                      <TableCell className="text-right text-sm font-mono tabular-nums font-bold text-[#3D2B1F]">{formatNum(filteredLiveStock.reduce((s, r) => s + r.closingStock, 0))}</TableCell>
                      <TableCell className="text-right text-sm font-mono tabular-nums font-bold text-[#C4652A]">{formatINR(filteredLiveStock.reduce((s, r) => s + r.closingStock * (gradeRateMap[r.grade] || 0), 0))}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 2 — Consignment Stock Report
            ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="consignment-stock" className="space-y-4">
          <Card className="rounded-xl border border-amber-100/60 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 max-w-md">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input placeholder="{t('challan.searchChallan')}" value={conSearch} onChange={(e) => setConSearch(e.target.value)} className="h-9 pl-9 text-sm border-amber-200/60 focus-visible:ring-[#C4652A]/30" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
            <CardHeader className="pb-3 bg-gradient-to-r from-amber-50/40 to-orange-50/20 border-b border-amber-100/40">
              <CardTitle className="text-base flex items-center gap-2">
                <Warehouse className="size-4 text-[#6B8E23]" />
                {t('stock.consignmentStock')} {t('stock.stockReport')}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-2 sm:px-4 pb-4 pt-4">
              <div className="overflow-x-auto rounded-lg border border-amber-200/40">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                      <TableHead className="text-white font-semibold text-xs">{t('challan.consignmentRef')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs">{t('challan.supplier')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs">{t('challan.grade')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">{t('stock.stockIn')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">{t('stock.soldBags')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">{t('stock.pendingBags')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">{t('sales.salesSummary')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-center">{t('common.status')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredConStock.length > 0 ? (
                      filteredConStock.map((row, idx) => (
                        <TableRow key={`${row.consignmentId}-${row.grade}-${idx}`} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'} hover:bg-amber-50/40 transition-colors`}>
                          <TableCell className="text-xs font-mono font-semibold text-[#3D2B1F]">{row.consignmentId}</TableCell>
                          <TableCell className="text-sm">{row.supplierName}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs font-semibold border-amber-300 text-amber-800 bg-amber-50/50">
                              {row.grade} <span className="opacity-70">({gradeHindiMap[row.grade]})</span>
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums">{formatNum(row.received)}</TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums text-red-600 font-medium">{formatNum(row.sold)}</TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums font-bold text-[#3D2B1F]">{formatNum(row.remaining)}</TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums">
                            <span className={`font-medium ${row.salePct >= 80 ? 'text-green-700' : row.salePct > 0 ? 'text-amber-700' : 'text-muted-foreground'}`}>
                              {row.salePct.toFixed(1)}%
                            </span>
                          </TableCell>
                          <TableCell className="text-center"><StatusBadge status={row.status} t={t} /></TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} className="h-24 text-center text-sm text-muted-foreground">
                          {t('common.noData')}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Consignment Summary */}
              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-green-200/60 bg-gradient-to-br from-green-50/50 to-emerald-50/30 p-3 text-center">
                  <p className="text-[11px] text-muted-foreground font-medium">{t('stock.liveStock')}</p>
                  <p className="text-lg font-bold font-mono tabular-nums text-green-700">{consignmentStockRows.filter((r) => r.status === 'Fully Sold').length}</p>
                </div>
                <div className="rounded-xl border border-amber-200/60 bg-gradient-to-br from-amber-50/50 to-orange-50/30 p-3 text-center">
                  <p className="text-[11px] text-muted-foreground font-medium">{t('stock.consignmentStock')}</p>
                  <p className="text-lg font-bold font-mono tabular-nums text-amber-700">{consignmentStockRows.filter((r) => r.status === 'Partially Sold').length}</p>
                </div>
                <div className="rounded-xl border border-sky-200/60 bg-gradient-to-br from-sky-50/50 to-blue-50/30 p-3 text-center">
                  <p className="text-[11px] text-muted-foreground font-medium">{t('stock.godownStock')}</p>
                  <p className="text-lg font-bold font-mono tabular-nums text-sky-700">{consignmentStockRows.filter((r) => r.status === 'In Stock').length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 3 — Godown Stock View
            ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="godown-stock" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {godowns.map((g) => {
              const capacityPct = Math.round((g.currentStock / g.capacity) * 100)
              const status = getGodownStatus(g)
              const breakdown = godownGradeBreakdown[g.id] || []
              const totalPackets = breakdown.reduce((s, b) => s + b.packets, 0)

              return (
                <Card key={g.id} className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  {/* Godown Header */}
                  <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-4 border-b border-amber-200/40">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-200/60 to-amber-300/40">
                          <Warehouse className="size-5 text-amber-800" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-[#3D2B1F]">{g.name}</h3>
                          <p className="text-xs text-muted-foreground">{g.location}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-semibold ${status.color}`}>{status.label}</span>
                        <p className="text-xs text-muted-foreground mt-0.5 font-mono tabular-nums">{formatNum(g.currentStock)} / {formatNum(g.capacity)} kg</p>
                      </div>
                    </div>

                    {/* Capacity Bar */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">{t('stock.stockSummary')}</span>
                        <span className="font-bold font-mono tabular-nums text-[#3D2B1F]">{capacityPct}%</span>
                      </div>
                      <Progress value={capacityPct} className={`h-3 ${getCapacityBarClass(capacityPct)}`} />
                    </div>
                  </div>

                  {/* Grade Breakdown */}
                  <CardContent className="p-4">
                    <p className="text-[11px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
                      {t('stock.gradeWiseStock')}
                    </p>
                    {breakdown.length > 0 ? (
                      <div className="overflow-x-auto rounded-lg border border-amber-200/40">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513]">
                              <TableHead className="text-[11px] py-1.5 font-semibold text-white">{t('challan.grade')}</TableHead>
                              <TableHead className="text-[11px] py-1.5 font-semibold text-white text-right">{t('stock.title')} (kg)</TableHead>
                              <TableHead className="text-[11px] py-1.5 font-semibold text-white text-right">{t('stock.totalBags')}</TableHead>
                              <TableHead className="text-[11px] py-1.5 font-semibold text-white text-right">% {t('common.total')}</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {breakdown.map((b) => (
                              <TableRow key={b.grade}>
                                <TableCell className="py-1.5">
                                  <Badge variant="outline" className="text-[11px] font-semibold border-amber-300 text-amber-800 bg-amber-50/50 px-1.5 py-0">
                                    {b.grade} <span className="opacity-70">({gradeHindiMap[b.grade]})</span>
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right text-xs font-mono tabular-nums py-1.5 font-medium">{formatNum(b.stock)}</TableCell>
                                <TableCell className="text-right text-xs font-mono tabular-nums py-1.5">{formatNum(b.packets)}</TableCell>
                                <TableCell className="text-right text-xs font-mono tabular-nums py-1.5">{g.currentStock > 0 ? ((b.stock / g.currentStock) * 100).toFixed(1) : '0.0'}%</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground text-center py-4">{t('stock.noStockData')}</p>
                    )}
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{t('stock.totalBags')}: <span className="font-medium text-foreground font-mono tabular-nums">{formatNum(totalPackets)}</span></span>
                      <span>{t('stock.title')}: <span className="font-medium text-foreground font-mono tabular-nums">{formatNum(g.currentStock)} kg</span></span>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 4 — Grade-wise Stock Report
            ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="grade-stock" className="space-y-4">
          {/* Grade Visual Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {stockData.map((s) => {
              const trend = gradeTrend[s.grade] || 'stable'
              const stockValue = s.closingStock * (gradeRateMap[s.grade] || 0)
              const desc = gradeDescMap[s.grade] || ''

              return (
                <Card key={s.grade} className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-4 border-b border-amber-200/40">
                    <div className="flex items-center justify-between mb-2">
                      <Badge className="text-sm font-bold bg-gradient-to-r from-amber-200 to-amber-300 text-amber-900 hover:from-amber-200 hover:to-amber-300 border-0">
                        {t('challan.grade')} {s.grade} <span className="opacity-70 ml-1">({gradeHindiMap[s.grade]})</span>
                      </Badge>
                      {trend === 'up' ? <ArrowUpRight className="size-4 text-green-600" /> : trend === 'down' ? <ArrowDownRight className="size-4 text-red-500" /> : <Minus className="size-4 text-muted-foreground" />}
                    </div>
                    <p className="text-[11px] text-muted-foreground mb-1">{desc}</p>
                    <p className="text-2xl font-bold font-mono tabular-nums text-[#3D2B1F]">
                      {formatNum(s.closingStock)}
                      <span className="text-sm font-normal text-muted-foreground ml-1">kg</span>
                    </p>
                    <p className="text-sm font-semibold font-mono tabular-nums text-[#C4652A] mt-1">{formatINR(stockValue)}</p>
                  </div>
                  <CardContent className="p-3 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">{t('stock.stockIn')}</span>
                      <span className="font-medium text-green-700 font-mono tabular-nums">{formatNum(s.received)} kg</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">{t('stock.soldBags')}</span>
                      <span className="font-medium text-red-600 font-mono tabular-nums">{formatNum(s.sold)} kg</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">{t('stock.stockOut')}</span>
                      <span className="font-medium text-orange-600 font-mono tabular-nums">{formatNum(s.damaged)} kg</span>
                    </div>
                    <div className="pt-1 border-t border-amber-100/60">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Turnover</span>
                        <span className="font-bold font-mono tabular-nums text-[#3D2B1F]">
                          {s.received > 0 ? ((s.sold / s.received) * 100).toFixed(1) : '0.0'}%
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Bar Chart */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm">
            <CardHeader className="pb-3 bg-gradient-to-r from-amber-50/40 to-orange-50/20 border-b border-amber-100/40">
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart3 className="size-4 text-[#D4A03C]" />
                {t('stock.gradeWiseStock')} / {t('stock.closingStock')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gradeChartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5DCC8" />
                    <XAxis dataKey="grade" tick={{ fontSize: 12, fontWeight: 'bold' }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip content={<GradeChartTooltip />} />
                    <Bar dataKey="closingStock" radius={[6, 6, 0, 0]} maxBarSize={60}>
                      {gradeChartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Aging Report */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm">
            <CardHeader className="pb-3 bg-gradient-to-r from-amber-50/40 to-orange-50/20 border-b border-amber-100/40">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="size-4 text-[#6B8E23]" />
                {t('stock.stockReport')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="overflow-x-auto rounded-lg border border-amber-200/40">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                      <TableHead className="text-white font-semibold text-xs">{t('challan.grade')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">0-3 {t('common.date')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">3-7 {t('common.date')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">7+ {t('common.date')}</TableHead>
                      <TableHead className="text-white font-semibold text-xs text-right">{t('common.total')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stockData.map((s, idx) => {
                      const aging = agingData[s.grade] || { zeroTo3: 0, threeTo7: 0, sevenPlus: 0 }
                      const total = aging.zeroTo3 + aging.threeTo7 + aging.sevenPlus
                      return (
                        <TableRow key={s.grade} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'} hover:bg-amber-50/40 transition-colors`}>
                          <TableCell>
                            <Badge variant="outline" className="text-xs font-semibold border-amber-300 text-amber-800 bg-amber-50/50">
                              {s.grade} <span className="opacity-70">({gradeHindiMap[s.grade]})</span>
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums font-medium text-green-700 bg-green-50/30">{formatNum(aging.zeroTo3)} kg</TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums font-medium text-amber-700 bg-amber-50/30">{formatNum(aging.threeTo7)} kg</TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums font-medium text-red-600 bg-red-50/30">{formatNum(aging.sevenPlus)} kg</TableCell>
                          <TableCell className="text-right text-sm font-mono tabular-nums font-bold text-[#3D2B1F]">{formatNum(total)} kg</TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Aging Legend */}
              <div className="mt-3 flex flex-wrap gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="size-3 rounded-full bg-green-500" />
                  <span className="text-muted-foreground">0-3 {t('stock.liveStock')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="size-3 rounded-full bg-amber-500" />
                  <span className="text-muted-foreground">3-7 {t('stock.stockSummary')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="size-3 rounded-full bg-red-500" />
                  <span className="text-muted-foreground">7+ {t('stock.stockOut')} &mdash; {t('sales.addProceeding')}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
