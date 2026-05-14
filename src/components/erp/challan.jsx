
import React, { useState, useMemo, useCallback, useRef } from 'react'
import {
  Plus,
  Trash2,
  Save,
  Printer,
  FileText,
  Copy,
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  Share2,
  Filter,
  CalendarDays,
  Truck,
  MapPin,
  Package,
  IndianRupee,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCcw,
  Stamp,
} from 'lucide-react'

import { challans, buyers, vehicles, consignments, grades } from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'
import { useTranslation } from '@/lib/i18n/use-translation'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'

// ── Types ──────────────────────────────────────────────────

// ── Helpers ────────────────────────────────────────────────

const formatINR = (n) => '₹' + n.toLocaleString('en-IN')

const formatDate = (d, locale = 'en-IN') =>
  new Date(d).toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

const statusConfig = {
  Delivered: {
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
    dotColor: 'bg-emerald-500',
    label: 'delivered',  // i18n key
  },
  Pending: {
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Clock,
    dotColor: 'bg-amber-500',
    label: 'pending',  // i18n key
  },
  Cancelled: {
    color: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
    dotColor: 'bg-red-500',
    label: 'cancelled',  // i18n key
  },
}

const ITEMS_PER_PAGE = 10

function generateChallanNo(existingChallans) {
  const nums = existingChallans
    .map((c) => {
      const m = c.id.match(/CHL-\d{4}-(\d+)/)
      return m ? parseInt(m[1], 10) : 0
    })
    .filter(Boolean)
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `CHL-2026-${String(next).padStart(3, '0')}`
}

function emptyItem() {
  return { grade: '', packets: 0, weight: 0, rate: 0, amount: 0 }
}

// ════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ════════════════════════════════════════════════════════════

export default function ChallanManagement() {
  const { selectedChallan, setSelectedChallan, language } = useAppStore()
  const t = useTranslation()
  const localeMap = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN' }
  const locale = localeMap[language] || 'en-IN'

  const [challanList, setChallanList] = useState(
    challans
  )

  const [activeTab, setActiveTab] = useState('list')

  // List filters
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterBuyer, setFilterBuyer] = useState('all')
  const [filterDateFrom, setFilterDateFrom] = useState('')
  const [filterDateTo, setFilterDateTo] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // View / Print dialog
  const [viewChallan, setViewChallan] = useState(null)
  const [printChallan, setPrintChallan] = useState(null)
  const [printDialogOpen, setPrintDialogOpen] = useState(false)

  // New challan form state
  const [formChallanNo] = useState(() => generateChallanNo(challans))
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0])
  const [formBuyerId, setFormBuyerId] = useState('')
  const [formVehicleNo, setFormVehicleNo] = useState('')
  const [formDeliveryLocation, setFormDeliveryLocation] = useState('')
  const [formConsignmentId, setFormConsignmentId] = useState('')
  const [formItems, setFormItems] = useState([emptyItem()])
  const [formRemarks, setFormRemarks] = useState('')
  const [saveSuccess, setSaveSuccess] = useState(false)

  const printRef = useRef(null)

  // Filtered challans
  const filteredChallans = useMemo(() => {
    let list = [...challanList]
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(
        (c) =>
          c.id.toLowerCase().includes(q) ||
          c.buyerName.toLowerCase().includes(q) ||
          c.vehicleNo.toLowerCase().includes(q) ||
          c.deliveryLocation.toLowerCase().includes(q)
      )
    }
    if (filterStatus !== 'all') list = list.filter((c) => c.status === filterStatus)
    if (filterBuyer !== 'all') list = list.filter((c) => c.buyerId === filterBuyer)
    if (filterDateFrom) list = list.filter((c) => c.date >= filterDateFrom)
    if (filterDateTo) list = list.filter((c) => c.date <= filterDateTo)
    return list
  }, [challanList, searchQuery, filterStatus, filterBuyer, filterDateFrom, filterDateTo])

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredChallans.length / ITEMS_PER_PAGE))
  const paginatedChallans = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE
    return filteredChallans.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredChallans, currentPage])

  // Form calculations
  const formTotals = useMemo(() => {
    const totalPackets = formItems.reduce((s, i) => s + (i.packets || 0), 0)
    const totalWeight = formItems.reduce((s, i) => s + (i.weight || 0), 0)
    const totalAmount = formItems.reduce((s, i) => s + (i.amount || 0), 0)
    return { totalPackets, totalWeight, totalAmount }
  }, [formItems])

  // Form handlers
  const updateFormItem = useCallback(
    (index, field, value) => {
      setFormItems((prev) => {
        const next = [...prev]
        const item = { ...next[index] }
        if (field === 'grade') {
          item.grade = value
        } else if (field === 'packets') {
          item.packets = Number(value) || 0
        } else if (field === 'weight') {
          item.weight = Number(value) || 0
          item.amount = Math.round(item.weight * item.rate * 100) / 100
        } else if (field === 'rate') {
          item.rate = Number(value) || 0
          item.amount = Math.round(item.weight * item.rate * 100) / 100
        }
        next[index] = item
        return next
      })
    },
    []
  )

  const addFormItem = useCallback(() => setFormItems((prev) => [...prev, emptyItem()]), [])
  const removeFormItem = useCallback((index) => {
    setFormItems((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)))
  }, [])

  const resetForm = useCallback(() => {
    setFormDate(new Date().toISOString().split('T')[0])
    setFormBuyerId('')
    setFormVehicleNo('')
    setFormDeliveryLocation('')
    setFormConsignmentId('')
    setFormItems([emptyItem()])
    setFormRemarks('')
    setSaveSuccess(false)
  }, [])

  const handleSave = useCallback(() => {
    const selectedBuyer = buyers.find((b) => b.id === formBuyerId)
    const newChallan = {
      id: formChallanNo,
      date: formDate,
      buyerId: formBuyerId,
      buyerName: selectedBuyer?.name || '',
      vehicleNo: formVehicleNo,
      deliveryLocation: formDeliveryLocation,
      consignmentId: formConsignmentId,
      items: formItems.filter((i) => i.grade && i.weight > 0),
      totalPackets: formTotals.totalPackets,
      totalWeight: formTotals.totalWeight,
      totalAmount: formTotals.totalAmount,
      remarks: formRemarks,
      status: 'Pending',
    }
    setChallanList((prev) => [newChallan, ...prev])
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 3000)
  }, [formChallanNo, formDate, formBuyerId, formVehicleNo, formDeliveryLocation, formConsignmentId, formItems, formTotals, formRemarks])

  const handleDuplicate = useCallback((challan) => {
    setActiveTab('new')
    setFormDate(challan.date)
    setFormBuyerId(challan.buyerId)
    setFormVehicleNo(challan.vehicleNo)
    setFormDeliveryLocation(challan.deliveryLocation)
    setFormConsignmentId(challan.consignmentId)
    setFormItems(challan.items.length > 0 ? challan.items.map((i) => ({ ...i })) : [emptyItem()])
    setFormRemarks(challan.remarks)
    setSaveSuccess(false)
  }, [])

  const handlePrint = useCallback((challan) => {
    setPrintChallan(challan)
    setPrintDialogOpen(true)
  }, [])

  const handleActualPrint = useCallback(() => {
    if (printRef.current) {
      const printWindow = window.open('', '_blank')
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>${t('challan.challanPrintTitle')} - ${printChallan?.id || ''}</title>
              <style>
                @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&display=swap');
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { font-family: 'Segoe UI', 'Noto Sans Devanagari', Arial, sans-serif; color: #1a1a1a; padding: 40px; background: #fff; }
                .challan { max-width: 800px; margin: 0 auto; border: 3px double #3D2B1F; padding: 32px; }
                .header { text-align: center; margin-bottom: 18px; border-bottom: 2.5px solid #3D2B1F; padding-bottom: 14px; }
                .header h1 { font-size: 22px; font-weight: 700; letter-spacing: 2px; color: #3D2B1F; }
                .header h2 { font-size: 12px; margin-top: 4px; color: #8B4513; font-weight: 600; }
                .header p { font-size: 10px; color: #666; margin-top: 3px; }
                .title-box { text-align: center; font-size: 18px; font-weight: 700; margin: 16px 0; letter-spacing: 3px; text-transform: uppercase; border: 2px solid #3D2B1F; padding: 8px 12px; background: #FFF8F0; }
                .title-box span { display: block; font-size: 11px; letter-spacing: 1px; color: #8B4513; font-weight: 600; margin-top: 2px; }
                .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 28px; margin-bottom: 18px; font-size: 12.5px; }
                .detail-row { display: flex; gap: 8px; }
                .detail-label { font-weight: 700; min-width: 150px; color: #3D2B1F; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
                th, td { border: 1px solid #3D2B1F; padding: 7px 10px; text-align: left; font-size: 12px; }
                th { background: #3D2B1F; color: white; font-weight: 600; text-align: center; }
                .text-right { text-align: right; }
                .totals { display: flex; justify-content: flex-end; margin-bottom: 18px; }
                .totals-table { width: 320px; }
                .totals-table td { border: 1px solid #3D2B1F; padding: 6px 10px; font-size: 12px; }
                .totals-table td:last-child { text-align: right; font-weight: 700; }
                .disclaimer { text-align: center; font-size: 10px; color: #888; margin: 14px 0; border-top: 1px dashed #ccc; padding-top: 10px; }
                .signatures { display: flex; justify-content: space-between; margin-top: 50px; font-size: 12px; }
                .sig-line { border-top: 1px solid #3D2B1F; width: 210px; padding-top: 5px; text-align: center; color: #3D2B1F; font-weight: 600; }
                .footer { text-align: center; font-size: 9px; color: #aaa; margin-top: 16px; }
                @media print { body { padding: 0; } .challan { border: 3px double #3D2B1F; } }
              </style>
            </head>
            <body>
              ${printRef.current.innerHTML}
            </body>
          </html>
        `)
        printWindow.document.close()
        printWindow.focus()
        setTimeout(() => { printWindow.print() }, 300)
      }
    }
  }, [printChallan, t, locale])

  // Reset page when filters change
  React.useEffect(() => { setCurrentPage(1) }, [searchQuery, filterStatus, filterBuyer, filterDateFrom, filterDateTo])

  // Open view dialog if selectedChallan is set
  React.useEffect(() => {
    if (selectedChallan) {
      const found = challanList.find((c) => c.id === selectedChallan)
      if (found) setViewChallan(found)
      setSelectedChallan(null)
    }
  }, [selectedChallan, challanList, setSelectedChallan])

  // Summary stats
  const totalChallanAmount = challanList.reduce((s, c) => s + c.totalAmount, 0)
  const pendingCount = challanList.filter((c) => c.status === 'Pending').length
  const deliveredCount = challanList.filter((c) => c.status === 'Delivered').length

  // ══════════════════════════════════════════════════════════
  // RENDER
  // ══════════════════════════════════════════════════════════

  return (
    <div className="space-y-6">
      {/* ── Page Header ─────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#C4652A] to-[#D4A03C] shadow-lg shadow-[#C4652A]/25 ring-1 ring-white/20">
            <FileText className="size-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#3D2B1F]">
              {t('challan.title')}
            </h1>
            <p className="text-sm text-[#8B4513]/70 font-medium">
              {t('app.companyName')} &mdash; {t('app.subtitle')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="gap-1.5 rounded-lg bg-gradient-to-r from-[#8B4513] to-[#C4652A] text-white shadow-md shadow-[#C4652A]/20 hover:shadow-lg hover:shadow-[#C4652A]/30 hover:scale-[1.02] transition-all border-0"
            onClick={() => setActiveTab('new')}
          >
            <Plus className="size-4" />
            {t('challan.newChallan')}
          </Button>
          <Badge
            variant="outline"
            className="gap-1.5 text-xs border-amber-200 text-amber-800 bg-amber-50/50 px-3 py-1"
          >
            <span className="size-1.5 rounded-full bg-[#C4652A] animate-pulse" />
            {challanList.length} {t('challan.challanList').split(' ')[0]}
          </Badge>
        </div>
      </div>

      {/* ── Quick Stats Row ─────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-amber-100/60 shadow-sm bg-gradient-to-br from-amber-50/60 to-orange-50/40 p-4 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#D4A03C]/20 to-[#C4652A]/10">
            <IndianRupee className="size-5 text-[#8B4513]" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#8B4513]/70">{t('challan.totalValue')}</p>
            <p className="text-lg font-bold font-mono tabular-nums text-[#3D2B1F]">
              {formatINR(totalChallanAmount)}
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-emerald-100/60 shadow-sm bg-gradient-to-br from-emerald-50/40 to-green-50/30 p-4 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-200/50 to-emerald-100/30">
            <CheckCircle2 className="size-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-emerald-700/70">{t('challan.completed')}</p>
            <p className="text-lg font-bold font-mono tabular-nums text-emerald-700">{deliveredCount}</p>
          </div>
        </div>
        <div className="rounded-xl border border-amber-100/60 shadow-sm bg-gradient-to-br from-amber-50/40 to-yellow-50/30 p-4 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-200/50 to-amber-100/30">
            <Clock className="size-5 text-amber-600" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-amber-700/70">{t('challan.pending')}</p>
            <p className="text-lg font-bold font-mono tabular-nums text-amber-700">{pendingCount}</p>
          </div>
        </div>
      </div>

      {/* ── Tabs ───────────────────────────────────────────── */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-[#3D2B1F]/5 border border-amber-100/60 h-11 p-1 rounded-lg">
          <TabsTrigger
            value="list"
            className="gap-1.5 text-sm px-5 rounded-md data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#3D2B1F] data-[state=active]:to-[#8B4513] data-[state=active]:text-white data-[state=active]:shadow-md"
          >
            <FileText className="size-4" />
            {t('challan.challanList')}
          </TabsTrigger>
          <TabsTrigger
            value="new"
            className="gap-1.5 text-sm px-5 rounded-md data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#3D2B1F] data-[state=active]:to-[#8B4513] data-[state=active]:text-white data-[state=active]:shadow-md"
          >
            <Plus className="size-4" />
            {t('challan.newChallan')} Challan
          </TabsTrigger>
        </TabsList>

        {/* ════════════════════════════════════════════════════
            TAB 1: CHALLAN LIST
            ════════════════════════════════════════════════════ */}
        <TabsContent value="list" className="space-y-4">
          {/* Search & Filters */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="flex size-6 items-center justify-center rounded-md bg-[#8B4513]/10">
                  <Filter className="size-3.5 text-[#8B4513]" />
                </div>
                <span className="text-sm font-semibold text-[#3D2B1F]">
                  {t('common.filter')} & {t('common.search')}
                </span>
              </div>
              <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
                <div className="relative flex-1 min-w-0">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#8B4513]/40 pointer-events-none" />
                  <Input
                    placeholder={t('challan.searchChallan')}
                    className="pl-9 h-9 border-amber-200/60 focus-visible:ring-[#C4652A]/30 focus-visible:border-[#C4652A]/40"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <CalendarDays className="size-3" /> {t('common.from')}
                  </Label>
                  <Input
                    type="date"
                    className="h-9 w-36 border-amber-200/60"
                    value={filterDateFrom}
                    onChange={(e) => setFilterDateFrom(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <CalendarDays className="size-3" /> {t('common.to')}
                  </Label>
                  <Input
                    type="date"
                    className="h-9 w-36 border-amber-200/60"
                    value={filterDateTo}
                    onChange={(e) => setFilterDateTo(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">{t('challan.buyer')}</Label>
                  <Select value={filterBuyer} onValueChange={setFilterBuyer}>
                    <SelectTrigger className="h-9 w-44 border-amber-200/60">
                      <SelectValue placeholder={t("common.all")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('common.allParties')}</SelectItem>
                      {buyers.map((b) => (
                        <SelectItem key={b.id} value={b.id}>
                          {b.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-[11px] text-muted-foreground">{t('common.status')}</Label>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="h-9 w-36 border-amber-200/60">
                      <SelectValue placeholder={t("common.all")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('common.all')} {t('common.status')}</SelectItem>
                      <SelectItem value="Delivered">{t('challan.completed')}</SelectItem>
                      <SelectItem value="Pending">{t('challan.pending')}</SelectItem>
                      <SelectItem value="Cancelled">{t('challan.cancelled')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Challan Table */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                    <TableHead className="text-white font-semibold text-xs">
                      {t('challan.challanNumber')}
                    </TableHead>
                    <TableHead className="text-white font-semibold text-xs">
                      {t('common.date')}
                    </TableHead>
                    <TableHead className="text-white font-semibold text-xs">
                      {t('challan.buyer')}
                    </TableHead>
                    <TableHead className="text-white font-semibold text-xs hidden md:table-cell">
                      {t('challan.vehicleNumber')}
                    </TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right hidden sm:table-cell">
                      {t('challan.totalBags')}
                    </TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right hidden sm:table-cell">
                      {t('stock.weight')}
                    </TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">
                      {t('common.amount')}
                    </TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center">
                      {t('common.status')}
                    </TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center">
                      {t('common.actions')}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedChallans.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="h-32 text-center text-muted-foreground">
                        <div className="flex flex-col items-center gap-2">
                          <FileText className="size-8 text-muted-foreground/20" />
                          <p className="text-sm font-medium">{t('challan.noChallans')}</p>
                          <p className="text-xs text-muted-foreground/60">{t('challan.noChallans')}</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedChallans.map((challan, idx) => {
                      const sc = statusConfig[challan.status]
                      const StatusIcon = sc?.icon || Clock
                      return (
                        <TableRow
                          key={challan.id}
                          className={`group transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'} hover:bg-amber-50/50`}
                        >
                          <TableCell className="font-mono text-xs font-semibold text-[#3D2B1F]">
                            {challan.id}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(challan.date, locale)}
                          </TableCell>
                          <TableCell className="font-medium text-sm">{challan.buyerName}</TableCell>
                          <TableCell className="hidden md:table-cell text-sm text-muted-foreground font-mono">
                            {challan.vehicleNo}
                          </TableCell>
                          <TableCell className="text-right hidden sm:table-cell text-sm font-mono tabular-nums">
                            {challan.totalPackets.toLocaleString('en-IN')}
                          </TableCell>
                          <TableCell className="text-right hidden sm:table-cell text-sm font-mono tabular-nums">
                            {challan.totalWeight.toLocaleString('en-IN')} kg
                          </TableCell>
                          <TableCell className="text-right font-semibold text-sm font-mono tabular-nums text-[#3D2B1F]">
                            {formatINR(challan.totalAmount)}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              variant="outline"
                              className={`text-[11px] px-2.5 py-0.5 gap-1 font-medium ${sc?.color || ''}`}
                            >
                              <StatusIcon className="size-3" />
                              {sc ? t('challan.' + sc.label) : challan.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-center gap-0.5">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-7 hover:bg-amber-100/60"
                                title={t("common.edit")}
                                onClick={() => setViewChallan(challan)}
                              >
                                <Eye className="size-3.5 text-[#8B4513]" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-7 hover:bg-amber-100/60"
                                title={t("common.print")}
                                onClick={() => handlePrint(challan)}
                              >
                                <Printer className="size-3.5 text-[#8B4513]" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-7 hover:bg-amber-100/60"
                                title={t("challan.editChallan")}
                                onClick={() => handleDuplicate(challan)}
                              >
                                <Copy className="size-3.5 text-[#8B4513]" />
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

            {/* Pagination */}
            {filteredChallans.length > ITEMS_PER_PAGE && (
              <div className="flex items-center justify-between border-t border-amber-100/60 bg-amber-50/30 px-4 py-3">
                <p className="text-xs text-muted-foreground font-mono tabular-nums">
                  {currentPage * ITEMS_PER_PAGE - ITEMS_PER_PAGE + 1}–
                  {Math.min(currentPage * ITEMS_PER_PAGE, filteredChallans.length)} /{' '}
                  {filteredChallans.length}
                </p>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-8 border-amber-200/60"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
                    .map((page, idx, arr) => {
                      const prev = arr[idx - 1]
                      const showEllipsis = prev !== undefined && page - prev > 1
                      return (
                        <React.Fragment key={page}>
                          {showEllipsis && (
                            <span className="px-1 text-xs text-muted-foreground">…</span>
                          )}
                          <Button
                            variant={currentPage === page ? 'default' : 'outline'}
                            size="icon"
                            className={`size-8 text-xs ${
                              currentPage === page
                                ? 'bg-gradient-to-r from-[#8B4513] to-[#C4652A] text-white border-0 shadow-sm'
                                : 'border-amber-200/60'
                            }`}
                            onClick={() => setCurrentPage(page)}
                          >
                            {page}
                          </Button>
                        </React.Fragment>
                      )
                    })}
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-8 border-amber-200/60"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </TabsContent>

        {/* ════════════════════════════════════════════════════
            TAB 2: NEW CHALLAN FORM
            ════════════════════════════════════════════════════ */}
        <TabsContent value="new" className="space-y-4">
          <Card className="rounded-xl border border-amber-100/60 shadow-sm">
            <CardHeader className="pb-3 border-b border-amber-100/40 bg-gradient-to-r from-amber-50/30 to-orange-50/20 rounded-t-xl">
              <div className="flex items-center gap-2">
                <div className="size-2 rounded-full bg-gradient-to-r from-[#8B4513] to-[#C4652A]" />
                <CardTitle className="text-base text-[#3D2B1F]">
                  {t('challan.createChallan')}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-5 space-y-6">
              {/* Header Fields */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                    <FileText className="size-3" /> {t('challan.challanNumber')}
                  </Label>
                  <Input
                    value={formChallanNo}
                    readOnly
                    className="bg-[#3D2B1F]/5 h-9 font-mono text-sm border-amber-200/60 text-[#3D2B1F] font-semibold"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                    <CalendarDays className="size-3" /> {t('common.date')}
                  </Label>
                  <Input
                    type="date"
                    className="h-9 border-amber-200/60"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    {t('challan.buyer')} <span className="text-red-400">*</span>
                  </Label>
                  <Select value={formBuyerId} onValueChange={setFormBuyerId}>
                    <SelectTrigger className="h-9 w-full border-amber-200/60">
                      <SelectValue placeholder={t('challan.buyer')} />
                    </SelectTrigger>
                    <SelectContent>
                      {buyers.map((b) => (
                        <SelectItem key={b.id} value={b.id}>
                          {b.name} — {b.shopName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                    <Truck className="size-3" /> {t('challan.vehicleNumber')}
                  </Label>
                  <Select value={formVehicleNo} onValueChange={setFormVehicleNo}>
                    <SelectTrigger className="h-9 w-full border-amber-200/60">
                      <SelectValue placeholder={t('challan.vehicleNumber')} />
                    </SelectTrigger>
                    <SelectContent>
                      {vehicles.map((v) => (
                        <SelectItem key={v.id} value={v.number}>
                          {v.number} — {v.driverName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                    <MapPin className="size-3" /> {t('challan.deliveryLocation')}
                  </Label>
                  <Input
                    placeholder={t('challan.deliveryLocation')}
                    className="h-9 border-amber-200/60"
                    value={formDeliveryLocation}
                    onChange={(e) => setFormDeliveryLocation(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                    <Package className="size-3" /> {t('challan.consignmentRef')}
                  </Label>
                  <Select value={formConsignmentId} onValueChange={setFormConsignmentId}>
                    <SelectTrigger className="h-9 w-full border-amber-200/60">
                      <SelectValue placeholder={t('challan.consignmentRef')} />
                    </SelectTrigger>
                    <SelectContent>
                      {consignments.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.id} — {c.supplierName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator className="bg-amber-100/60" />

              {/* Item Table */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-gradient-to-r from-[#8B4513] to-[#C4652A]" />
                    <h3 className="text-sm font-semibold text-[#3D2B1F]">
                      {t('challan.challanDetails')}
                    </h3>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1.5 h-8 border-amber-200/60 text-[#8B4513] hover:bg-amber-50"
                    onClick={addFormItem}
                  >
                    <Plus className="size-3.5" /> {t('common.add')}
                  </Button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-amber-200/40">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                        <TableHead className="text-white font-semibold text-xs w-[50px] text-center">
                          #
                        </TableHead>
                        <TableHead className="text-white font-semibold text-xs">
                          {t('challan.grade')}
                        </TableHead>
                        <TableHead className="text-white font-semibold text-xs text-right">
                          {t('challan.totalBags')}
                        </TableHead>
                        <TableHead className="text-white font-semibold text-xs text-right">
                          {t('stock.weight')}
                        </TableHead>
                        <TableHead className="text-white font-semibold text-xs text-right">
                          {t('challan.rate')}
                        </TableHead>
                        <TableHead className="text-white font-semibold text-xs text-right">
                          {t('common.total')}
                        </TableHead>
                        <TableHead className="text-white font-semibold text-xs w-[60px] text-center" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {formItems.map((item, idx) => (
                        <TableRow
                          key={idx}
                          className={idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}
                        >
                          <TableCell className="text-center text-xs text-muted-foreground font-mono">
                            {idx + 1}
                          </TableCell>
                          <TableCell>
                            <Select
                              value={item.grade}
                              onValueChange={(val) => updateFormItem(idx, 'grade', val)}
                            >
                              <SelectTrigger className="h-8 text-sm w-full border-amber-200/60">
                                <SelectValue placeholder={t('challan.grade')} />
                              </SelectTrigger>
                              <SelectContent>
                                {grades
                                  .filter((g) => g.active)
                                  .map((g) => (
                                    <SelectItem key={g.id} value={g.name}>
                                      {g.name} ({g.hindiName}) — {g.description}
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min={0}
                              className="h-8 text-right text-sm font-mono tabular-nums border-amber-200/60"
                              value={item.packets || ''}
                              placeholder="0"
                              onChange={(e) => updateFormItem(idx, 'packets', e.target.value)}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min={0}
                              step="0.5"
                              className="h-8 text-right text-sm font-mono tabular-nums border-amber-200/60"
                              value={item.weight || ''}
                              placeholder="0"
                              onChange={(e) => updateFormItem(idx, 'weight', e.target.value)}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min={0}
                              step="0.25"
                              className="h-8 text-right text-sm font-mono tabular-nums border-amber-200/60"
                              value={item.rate || ''}
                              placeholder="0"
                              onChange={(e) => updateFormItem(idx, 'rate', e.target.value)}
                            />
                          </TableCell>
                          <TableCell className="text-right font-semibold text-sm font-mono tabular-nums text-[#3D2B1F]">
                            {formatINR(item.amount)}
                          </TableCell>
                          <TableCell className="text-center">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-7 text-red-400 hover:text-red-600 hover:bg-red-50"
                              disabled={formItems.length <= 1}
                              onClick={() => removeFormItem(idx)}
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              <Separator className="bg-amber-100/60" />

              {/* Footer Calculations */}
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex-1 max-w-md">
                  <Label className="text-xs font-medium text-muted-foreground">
                    {t('common.remarks')}
                  </Label>
                  <Textarea
                    placeholder={t('common.remarks')}
                    className="mt-1.5 text-sm min-h-[80px] border-amber-200/60"
                    value={formRemarks}
                    onChange={(e) => setFormRemarks(e.target.value)}
                  />
                </div>
                <div className="rounded-xl border-2 border-[#D4A03C]/30 bg-gradient-to-br from-amber-50/60 to-orange-50/40 p-4 space-y-3 min-w-[300px] shadow-inner">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#8B4513]/70 font-medium">{t('challan.totalBags')}</span>
                    <span className="font-bold font-mono tabular-nums text-[#3D2B1F]">
                      {formTotals.totalPackets.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#8B4513]/70 font-medium">{t('stock.weight')}</span>
                    <span className="font-bold font-mono tabular-nums text-[#3D2B1F]">
                      {formTotals.totalWeight.toLocaleString('en-IN')} kg
                    </span>
                  </div>
                  <Separator className="bg-[#D4A03C]/30" />
                  <div className="flex items-center justify-between text-base">
                    <span className="font-bold text-[#3D2B1F]">{t('challan.totalValue')}</span>
                    <span className="font-bold font-mono tabular-nums text-[#C4652A] text-xl">
                      {formatINR(formTotals.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Success message */}
              {saveSuccess && (
                <div className="rounded-lg border border-emerald-200 bg-gradient-to-r from-emerald-50 to-green-50 p-3 text-sm text-emerald-800 flex items-center gap-2 shadow-sm">
                  <CheckCircle2 className="size-4" />
                  <span className="font-medium">{t('challan.createChallan')} ✓</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  className="gap-1.5 bg-gradient-to-r from-[#8B4513] to-[#C4652A] text-white shadow-md shadow-[#C4652A]/20 hover:shadow-lg hover:scale-[1.02] transition-all border-0"
                  onClick={handleSave}
                >
                  <Save className="size-4" /> {t('common.save')}
                </Button>
                <Button
                  variant="outline"
                  className="gap-1.5 border-amber-200/60 text-[#8B4513] hover:bg-amber-50"
                  onClick={() => {
                    if (formItems.length > 0 && formItems[0].grade) {
                      const tempChallan = {
                        id: formChallanNo,
                        date: formDate,
                        buyerId: formBuyerId,
                        buyerName: buyers.find((b) => b.id === formBuyerId)?.name || '',
                        vehicleNo: formVehicleNo,
                        deliveryLocation: formDeliveryLocation,
                        consignmentId: formConsignmentId,
                        items: formItems,
                        totalPackets: formTotals.totalPackets,
                        totalWeight: formTotals.totalWeight,
                        totalAmount: formTotals.totalAmount,
                        remarks: formRemarks,
                        status: 'Pending',
                      }
                      handlePrint(tempChallan)
                    }
                  }}
                >
                  <Printer className="size-4" /> {t('common.print')}
                </Button>
                <Button variant="outline" className="gap-1.5 border-amber-200/60 text-[#8B4513] hover:bg-amber-50">
                  <Share2 className="size-4" /> {t('common.export')}
                </Button>
                <Button
                  variant="outline"
                  className="gap-1.5 border-amber-200/60 text-[#8B4513] hover:bg-amber-50"
                  onClick={resetForm}
                >
                  <RotateCcw className="size-4" /> {t('common.reset')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ══════════════════════════════════════════════════════
          VIEW CHALLAN DIALOG
          ══════════════════════════════════════════════════════ */}
      <Dialog open={!!viewChallan} onOpenChange={(open) => !open && setViewChallan(null)}>
        <DialogContent className="max-w-2xl">
          {viewChallan && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-[#3D2B1F]">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-[#C4652A]/10">
                    <Eye className="size-4 text-[#C4652A]" />
                  </div>
                  {t('challan.challanDetails')} — {viewChallan.id}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-[11px] text-muted-foreground">{t('common.date')}</Label>
                    <p className="text-sm font-medium">{formatDate(viewChallan.date, locale)}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-muted-foreground">{t('challan.buyer')}</Label>
                    <p className="text-sm font-medium">{viewChallan.buyerName}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-muted-foreground">{t('challan.vehicleNumber')}</Label>
                    <p className="text-sm font-medium font-mono">{viewChallan.vehicleNo}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-muted-foreground">{t('challan.deliveryLocation')}</Label>
                    <p className="text-sm font-medium">{viewChallan.deliveryLocation}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-muted-foreground">{t('challan.consignmentRef')}</Label>
                    <p className="text-sm font-medium font-mono">{viewChallan.consignmentId}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-muted-foreground">{t('common.status')}</Label>
                    <Badge
                      variant="outline"
                      className={`text-[11px] px-2.5 py-0.5 ${statusConfig[viewChallan.status]?.color || ''}`}
                    >
                      {statusConfig[viewChallan.status]?.label || viewChallan.status}
                    </Badge>
                  </div>
                </div>
                <Separator />
                <div className="overflow-x-auto rounded-lg border border-amber-200/40">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513]">
                        <TableHead className="text-white text-xs">{t('challan.grade')}</TableHead>
                        <TableHead className="text-white text-xs text-right">{t('challan.totalBags')}</TableHead>
                        <TableHead className="text-white text-xs text-right">{t('stock.weight')}</TableHead>
                        <TableHead className="text-white text-xs text-right">{t('challan.rate')}</TableHead>
                        <TableHead className="text-white text-xs text-right">{t('common.total')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {viewChallan.items.map((item, idx) => (
                        <TableRow key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/30'}>
                          <TableCell className="font-semibold text-sm">{item.grade}</TableCell>
                          <TableCell className="text-right font-mono tabular-nums text-sm">
                            {item.packets.toLocaleString('en-IN')}
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums text-sm">
                            {item.weight.toLocaleString('en-IN')} kg
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums text-sm">
                            ₹{item.rate}/kg
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums text-sm font-semibold">
                            {formatINR(item.amount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="rounded-xl border-2 border-[#D4A03C]/30 bg-gradient-to-br from-amber-50/60 to-orange-50/40 p-4 flex items-center justify-between">
                  <div className="flex gap-6">
                    <div>
                      <p className="text-[11px] text-[#8B4513]/70">{t('challan.totalBags')}</p>
                      <p className="font-bold font-mono tabular-nums text-[#3D2B1F]">
                        {viewChallan.totalPackets.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#8B4513]/70">{t('stock.weight')}</p>
                      <p className="font-bold font-mono tabular-nums text-[#3D2B1F]">
                        {viewChallan.totalWeight.toLocaleString('en-IN')} kg
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-[#8B4513]/70">{t('challan.totalValue')}</p>
                    <p className="text-xl font-bold font-mono tabular-nums text-[#C4652A]">
                      {formatINR(viewChallan.totalAmount)}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ══════════════════════════════════════════════════════
          PRINT PREVIEW DIALOG
          ══════════════════════════════════════════════════════ */}
      <Dialog open={printDialogOpen} onOpenChange={setPrintDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#3D2B1F]">
              <div className="flex size-8 items-center justify-center rounded-lg bg-[#C4652A]/10">
                <Printer className="size-4 text-[#C4652A]" />
              </div>
              {t('common.print')} {t('challan.challanDetails')} — {printChallan?.id}
            </DialogTitle>
          </DialogHeader>

          {/* A4-style print layout */}
          <div ref={printRef} className="border-[3px] border-double border-[#3D2B1F] p-8 bg-white rounded-sm">
            {/* Company Header */}
            <div className="text-center border-b-[2.5px] border-[#3D2B1F] pb-3 mb-4">
              <h1 className="text-[22px] font-bold tracking-[2px] text-[#3D2B1F]">
                {t('app.companyName')}
              </h1>
              <p className="text-[12px] text-[#8B4513] mt-1 font-semibold">
                {t('app.subtitle')} | {t('app.address')}
              </p>
              <p className="text-[10px] text-gray-500 mt-0.5">
                APMC Market Yard &middot; Ph: 0253-1234567 &middot; GSTIN: 27AABCM1234F1Z5
              </p>
            </div>

            {/* Title in bordered box */}
            <div className="text-center border-2 border-[#3D2B1F] py-2 mb-4 bg-[#FFF8F0]">
              <h2 className="text-[18px] font-bold tracking-[3px] text-[#3D2B1F] uppercase">
                CHALLAN
              </h2>
              <span className="block text-[12px] tracking-[1px] text-[#8B4513] font-semibold">
                {t('challan.title')}
              </span>
            </div>

            {/* Details */}
            {printChallan && (
              <>
                <div className="grid grid-cols-2 gap-x-8 gap-y-1.5 mb-4 text-[12.5px]">
                  <div className="flex gap-2">
                    <span className="font-bold text-[#3D2B1F] min-w-[150px]">
                      {t('challan.challanNumber')}:
                    </span>
                    <span className="font-mono">{printChallan.id}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold text-[#3D2B1F] min-w-[150px]">
                      {t('common.date')}:
                    </span>
                    <span>{formatDate(printChallan.date, locale)}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold text-[#3D2B1F] min-w-[150px]">
                      {t('challan.buyer')}:
                    </span>
                    <span>{printChallan.buyerName}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold text-[#3D2B1F] min-w-[150px]">
                      {t('challan.vehicleNumber')}:
                    </span>
                    <span className="font-mono">{printChallan.vehicleNo}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold text-[#3D2B1F] min-w-[150px]">
                      {t('challan.deliveryLocation')} At:
                    </span>
                    <span>{printChallan.deliveryLocation}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold text-[#3D2B1F] min-w-[150px]">
                      {t('challan.consignmentRef')}:
                    </span>
                    <span className="font-mono">{printChallan.consignmentId}</span>
                  </div>
                </div>

                {/* Item Table with borders */}
                <table className="w-full border-collapse mb-4">
                  <thead>
                    <tr className="bg-[#3D2B1F]">
                      <th className="border border-[#3D2B1F] px-2 py-1.5 text-white text-[11px] text-center font-semibold">
                        #
                      </th>
                      <th className="border border-[#3D2B1F] px-2 py-1.5 text-white text-[11px] text-center font-semibold">
                        {t('challan.grade')}
                      </th>
                      <th className="border border-[#3D2B1F] px-2 py-1.5 text-white text-[11px] text-center font-semibold">
                        {t('challan.grade')}
                      </th>
                      <th className="border border-[#3D2B1F] px-2 py-1.5 text-white text-[11px] text-center font-semibold">
                        {t('challan.totalBags')}
                      </th>
                      <th className="border border-[#3D2B1F] px-2 py-1.5 text-white text-[11px] text-center font-semibold">
                        {t('stock.weight')}
                      </th>
                      <th className="border border-[#3D2B1F] px-2 py-1.5 text-white text-[11px] text-center font-semibold">
                        {t('challan.rate')}
                      </th>
                      <th className="border border-[#3D2B1F] px-2 py-1.5 text-white text-[11px] text-center font-semibold">
                        {t('common.total')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {printChallan.items.map((item, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/50'}>
                        <td className="border border-[#3D2B1F] px-2 py-1.5 text-center text-[11px]">
                          {idx + 1}
                        </td>
                        <td className="border border-[#3D2B1F] px-2 py-1.5 text-center text-[11px]">
                          {t('stock.commodity')}
                        </td>
                        <td className="border border-[#3D2B1F] px-2 py-1.5 text-center text-[11px] font-semibold">
                          {item.grade}
                        </td>
                        <td className="border border-[#3D2B1F] px-2 py-1.5 text-right text-[11px] font-mono">
                          {item.packets.toLocaleString('en-IN')}
                        </td>
                        <td className="border border-[#3D2B1F] px-2 py-1.5 text-right text-[11px] font-mono">
                          {item.weight.toLocaleString('en-IN')}
                        </td>
                        <td className="border border-[#3D2B1F] px-2 py-1.5 text-right text-[11px] font-mono">
                          ₹{item.rate}
                        </td>
                        <td className="border border-[#3D2B1F] px-2 py-1.5 text-right text-[11px] font-mono font-semibold">
                          {formatINR(item.amount)}
                        </td>
                      </tr>
                    ))}
                    {/* Total Row */}
                    <tr className="bg-[#FFF8F0] font-bold">
                      <td className="border border-[#3D2B1F] px-2 py-1.5 text-center text-[11px]" colSpan={3}>
                        {t('common.grandTotal')}
                      </td>
                      <td className="border border-[#3D2B1F] px-2 py-1.5 text-right text-[11px] font-mono">
                        {printChallan.totalPackets.toLocaleString('en-IN')}
                      </td>
                      <td className="border border-[#3D2B1F] px-2 py-1.5 text-right text-[11px] font-mono">
                        {printChallan.totalWeight.toLocaleString('en-IN')}
                      </td>
                      <td className="border border-[#3D2B1F] px-2 py-1.5 text-right text-[11px]"></td>
                      <td className="border border-[#3D2B1F] px-2 py-1.5 text-right text-[11px] font-mono">
                        {formatINR(printChallan.totalAmount)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {printChallan.remarks && (
                  <p className="text-[11px] text-gray-600 mb-6">
                    <span className="font-bold text-[#3D2B1F]">{t('common.remarks')}:</span>{' '}
                    {printChallan.remarks}
                  </p>
                )}

                {/* Disclaimer */}
                <div className="text-center border-t border-dashed border-gray-300 pt-2 mb-4">
                  <p className="text-[10px] text-gray-500 font-medium">
                    Claims if any must be intimated in time | {t('challan.challanDetails')}
                  </p>
                </div>

                {/* Signatures */}
                <div className="flex justify-between mt-8 text-[12px] text-[#3D2B1F] font-semibold">
                  <div className="border-t border-[#3D2B1F] w-[210px] pt-1.5 text-center">
                    {t('challan.buyer')}
                  </div>
                  <div className="border-t border-[#3D2B1F] w-[210px] pt-1.5 text-center">
                    {t('challan.authorizedSign')}
                  </div>
                </div>

                <p className="text-[9px] text-gray-400 text-center mt-4">
                  {t('challan.generatedOn')}: {new Date().toLocaleDateString()} &middot; {t('app.companyName')} &middot;
                  {t('challan.challanPrintTitle')}
                </p>
              </>
            )}
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <Button
              variant="outline"
              className="border-amber-200/60"
              onClick={() => setPrintDialogOpen(false)}
            >
              {t('common.close')}
            </Button>
            <Button
              className="gap-1.5 bg-gradient-to-r from-[#8B4513] to-[#C4652A] text-white shadow-md hover:shadow-lg hover:scale-[1.02] transition-all border-0"
              onClick={handleActualPrint}
            >
              <Printer className="size-4" /> {t('common.print')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
