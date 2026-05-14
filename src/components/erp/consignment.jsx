'use client'

import React, { useState, useMemo, useCallback } from 'react'
import {
  Plus,
  Trash2,
  Save,
  Printer,
  X,
  Upload,
  Package,
  Calculator,
  FileText,
  TrendingUp,
  CalendarDays,
  Truck,
  Warehouse,
  UserCircle,
  Image as ImageIcon,
  FileCheck,
  BarChart3,
  ArrowDown,
  Percent,
  IndianRupee,
} from 'lucide-react'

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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'

import { suppliers, vehicles, godowns, consignments, grades } from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'

// ── Types ──────────────────────────────────────────────────────────────────

// ── Helpers ────────────────────────────────────────────────────────────────

const formatINR = (n) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })

const formatNum = (n) =>
  n.toLocaleString('en-IN', { maximumFractionDigits: 2 })

const todayStr = () => new Date().toISOString().split('T')[0]

const formatDateBadge = () => {
  const d = new Date()
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const nextConsignmentNo = () => {
  const last = consignments.reduce((max, c) => {
    const num = parseInt(c.id.split('-').pop() || '0', 10)
    return num > max ? num : max
  }, 0)
  return `CON-2026-${String(last + 1).padStart(3, '0')}`
}

let rowCounter = 0
const newRowId = () => `row-${++rowCounter}`

const createEmptyGradeRow = () => ({
  id: newRowId(),
  grade: '',
  packets: 0,
  sourceWeight: 0,
  receivedWeight: 0,
  targetRate: 0,
})

// ── Main Component ─────────────────────────────────────────────────────────

export default function ConsignmentEntry() {
  const { setCurrentPage } = useAppStore()

  // ── Header State ───────────────────────────────────────────────────────
  const [consignmentNo] = useState(nextConsignmentNo)
  const [date, setDate] = useState(todayStr)
  const [supplierId, setSupplierId] = useState('')
  const [lorryId, setLorryId] = useState('')
  const [arrivalDateTime, setArrivalDateTime] = useState('')
  const [godownId, setGodownId] = useState('')
  const [brokerRef, setBrokerRef] = useState('')
  const [remarks, setRemarks] = useState('')

  // ── Grade Rows State ───────────────────────────────────────────────────
  const [gradeRows, setGradeRows] = useState([createEmptyGradeRow()])

  // ── Derived: Supplier info ─────────────────────────────────────────────
  const selectedSupplier = useMemo(
    () => suppliers.find((s) => s.id === supplierId),
    [supplierId]
  )

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === lorryId),
    [lorryId]
  )

  const selectedGodown = useMemo(
    () => godowns.find((g) => g.id === godownId),
    [godownId]
  )

  // ── Derived: Supplier history ──────────────────────────────────────────
  const supplierConsignments = useMemo(() => {
    if (!selectedSupplier) return []
    return consignments
      .filter((c) => c.supplierId === selectedSupplier.id)
      .slice(0, 5)
  }, [selectedSupplier])

  const previousOutstanding = useMemo(() => {
    if (!selectedSupplier) return 0
    return 25000
  }, [selectedSupplier])

  const avgCommission = useMemo(() => {
    if (supplierConsignments.length === 0) return 0
    return Math.round(
      supplierConsignments.reduce((sum, c) => sum + c.estimatedCommission, 0) /
        supplierConsignments.length
    )
  }, [supplierConsignments])

  // ── Grade Row Calculations ─────────────────────────────────────────────
  const calcWeightDiff = (row) =>
    row.sourceWeight - row.receivedWeight

  const calcAvgWtPerPacket = (row) =>
    row.packets > 0 ? row.receivedWeight / row.packets : 0

  const calcExpectedValue = (row) =>
    row.receivedWeight * row.targetRate

  // ── Totals ─────────────────────────────────────────────────────────────
  const totals = useMemo(() => {
    const totalPackets = gradeRows.reduce((s, r) => s + r.packets, 0)
    const totalSourceWeight = gradeRows.reduce((s, r) => s + r.sourceWeight, 0)
    const totalReceivedWeight = gradeRows.reduce((s, r) => s + r.receivedWeight, 0)
    const totalWeightLoss = gradeRows.reduce(
      (s, r) => s + calcWeightDiff(r),
      0
    )
    const expectedValue = gradeRows.reduce(
      (s, r) => s + calcExpectedValue(r),
      0
    )
    const commissionPct = selectedSupplier?.commissionPct ?? 5
    const estimatedCommission = Math.round(
      (expectedValue * commissionPct) / 100
    )
    return {
      totalPackets,
      totalSourceWeight,
      totalReceivedWeight,
      totalWeightLoss,
      expectedValue,
      estimatedCommission,
      commissionPct,
    }
  }, [gradeRows, selectedSupplier])

  // ── Grade Row Handlers ─────────────────────────────────────────────────
  const updateGradeRow = useCallback(
    (id, field, value) => {
      setGradeRows((prev) =>
        prev.map((row) =>
          row.id === id ? { ...row, [field]: value } : row
        )
      )
    },
    []
  )

  const addGradeRow = useCallback(() => {
    setGradeRows((prev) => [...prev, createEmptyGradeRow()])
  }, [])

  const removeGradeRow = useCallback((id) => {
    setGradeRows((prev) => {
      if (prev.length <= 1) return prev
      return prev.filter((row) => row.id !== id)
    })
  }, [])

  // ── Action Handlers ────────────────────────────────────────────────────
  const handleSave = () => {
    alert(`Consignment ${consignmentNo} saved successfully!`)
  }

  const handleSaveAndNew = () => {
    handleSave()
    setDate(todayStr())
    setSupplierId('')
    setLorryId('')
    setArrivalDateTime('')
    setGodownId('')
    setBrokerRef('')
    setRemarks('')
    setGradeRows([createEmptyGradeRow()])
  }

  const handleCancel = () => {
    setCurrentPage('dashboard')
  }

  // ── Quick Stats ────────────────────────────────────────────────────────
  const quickStats = useMemo(() => {
    const thisMonth = consignments.filter(
      (c) => c.date.startsWith('2026-05')
    )
    const totalConsignments = thisMonth.length || 12
    const avgWeightLossPct =
      thisMonth.length > 0
        ? thisMonth.reduce(
            (s, c) =>
              s +
              (c.totalSourceWeight > 0
                ? (c.totalWeightLoss / c.totalSourceWeight) * 100
                : 0),
            0
        ) / thisMonth.length
        : 1.8
    const avgCommissionRate =
      thisMonth.length > 0
        ? thisMonth.reduce(
            (s, c) =>
              s +
              (c.expectedValue > 0
                ? (c.estimatedCommission / c.expectedValue) * 100
                : 0),
            0
        ) / thisMonth.length
        : 5.2
    return { totalConsignments, avgWeightLossPct, avgCommissionRate }
  }, [])

  // ────────────────────────────────────────────────────────────────────────
  // RENDER
  // ────────────────────────────────────────────────────────────────────────

  return (
    <div className="pb-24">
      {/* ══════════════════════════════════════════════════════════════════════
          PAGE HEADER
          ══════════════════════════════════════════════════════════════════════ */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#C4652A] to-[#8B4513] shadow-md">
            <Package className="size-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#3D2B1F]">
              New Onion Consignment Entry
            </h1>
            <p className="text-sm text-[#CD853F]">
              M/s Mahalakshmi Onion Commission &mdash; Consignment Registration
            </p>
          </div>
        </div>
        <Badge
          className="w-fit gap-2 bg-[#3D2B1F]/5 text-[#3D2B1F] border-[#3D2B1F]/10 hover:bg-[#3D2B1F]/10 px-3 py-1.5 text-sm font-medium"
          variant="outline"
        >
          <CalendarDays className="size-3.5" />
          {formatDateBadge()}
        </Badge>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          TWO-COLUMN LAYOUT (65% / 35%)
          ══════════════════════════════════════════════════════════════════════ */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* ═══════════════════════════════════════════════════════════════════
            LEFT SIDE — Main Form (65%)
            ═══════════════════════════════════════════════════════════════════ */}
        <div className="w-full lg:w-[65%] space-y-6">

          {/* ── Consignment Details Card ──────────────────────────────────── */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
            <div className="border-l-4 border-[#8B4513]">
              <CardHeader className="pb-4 pt-5 px-6">
                <CardTitle className="text-base font-semibold text-[#3D2B1F] flex items-center gap-2.5">
                  <FileText className="size-4.5 text-[#8B4513]" />
                  Consignment Details
                </CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                  {/* Consignment No */}
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium text-[#3D2B1F]">
                      Consignment No
                    </Label>
                    <Input
                      value={consignmentNo}
                      readOnly
                      className="h-10 bg-muted/50 font-mono text-sm font-semibold text-[#8B4513] border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-lg"
                    />
                  </div>

                  {/* Date */}
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium text-[#3D2B1F]">
                      Date <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="h-10 border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-lg"
                    />
                  </div>

                  {/* Supplier Name */}
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium text-[#3D2B1F]">
                      Supplier Name <span className="text-red-500">*</span>
                    </Label>
                    <Select value={supplierId} onValueChange={setSupplierId}>
                      <SelectTrigger className="w-full h-10 border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-lg">
                        <SelectValue placeholder="Select Supplier" />
                      </SelectTrigger>
                      <SelectContent>
                        {suppliers
                          .filter((s) => s.active)
                          .map((s) => (
                            <SelectItem key={s.id} value={s.id}>
                              <div className="flex items-center gap-2">
                                <UserCircle className="size-3.5 text-[#8B4513]" />
                                {s.name}
                                <span className="text-muted-foreground text-xs">({s.place})</span>
                              </div>
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Place (auto-filled) */}
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium text-[#3D2B1F]">
                      Place
                    </Label>
                    <Input
                      value={selectedSupplier?.place ?? ''}
                      readOnly
                      placeholder="Auto-filled"
                      className="h-10 bg-muted/50 border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-lg text-muted-foreground"
                    />
                  </div>

                  {/* Lorry Number */}
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium text-[#3D2B1F]">
                      Lorry Number <span className="text-red-500">*</span>
                    </Label>
                    <Select value={lorryId} onValueChange={setLorryId}>
                      <SelectTrigger className="w-full h-10 border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-lg">
                        <SelectValue placeholder="Select Vehicle" />
                      </SelectTrigger>
                      <SelectContent>
                        {vehicles.map((v) => (
                          <SelectItem key={v.id} value={v.id}>
                            <div className="flex items-center gap-2">
                              <Truck className="size-3.5 text-[#6B8E23]" />
                              {v.number}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Driver Name (auto-filled) */}
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium text-[#3D2B1F]">
                      Driver Name
                    </Label>
                    <Input
                      value={selectedVehicle?.driverName ?? ''}
                      readOnly
                      placeholder="Auto-filled"
                      className="h-10 bg-muted/50 border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-lg text-muted-foreground"
                    />
                  </div>

                  {/* Arrival Date & Time */}
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium text-[#3D2B1F]">
                      Arrival Date & Time
                    </Label>
                    <Input
                      type="datetime-local"
                      value={arrivalDateTime}
                      onChange={(e) => setArrivalDateTime(e.target.value)}
                      className="h-10 border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-lg"
                    />
                  </div>

                  {/* Godown */}
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium text-[#3D2B1F]">
                      Godown <span className="text-red-500">*</span>
                    </Label>
                    <Select value={godownId} onValueChange={setGodownId}>
                      <SelectTrigger className="w-full h-10 border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-lg">
                        <SelectValue placeholder="Select Godown" />
                      </SelectTrigger>
                      <SelectContent>
                        {godowns
                          .filter((g) => g.status === 'Active')
                          .map((g) => (
                            <SelectItem key={g.id} value={g.id}>
                              <div className="flex items-center gap-2">
                                <Warehouse className="size-3.5 text-[#D4A03C]" />
                                {g.name}
                              </div>
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Broker Reference */}
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium text-[#3D2B1F]">
                      Broker Reference
                    </Label>
                    <Input
                      value={brokerRef}
                      onChange={(e) => setBrokerRef(e.target.value)}
                      placeholder="e.g. BR-106"
                      className="h-10 border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-lg"
                    />
                  </div>
                </div>

                {/* Remarks */}
                <div className="mt-5 space-y-1.5">
                  <Label className="text-sm font-medium text-[#3D2B1F]">
                    Remarks
                  </Label>
                  <Textarea
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Any additional notes about this consignment..."
                    className="min-h-[70px] resize-none border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-lg"
                    rows={2}
                  />
                </div>
              </CardContent>
            </div>
          </Card>

          {/* ── Grade-wise Onion Entry Card ───────────────────────────────── */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
            <div className="border-l-4 border-gradient-to-b from-[#C4652A] to-[#D4A03C] border-l-[#C4652A]">
              <CardHeader className="pb-3 pt-5 px-6">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold text-[#3D2B1F] flex items-center gap-2.5">
                    <div className="flex size-5 items-center justify-center rounded bg-gradient-to-br from-[#C4652A] to-[#D4A03C]">
                      <Package className="size-3 text-white" />
                    </div>
                    Grade-wise Onion Entry
                  </CardTitle>
                  <Badge className="bg-[#C4652A]/10 text-[#C4652A] border-[#C4652A]/20 hover:bg-[#C4652A]/15 text-xs font-semibold px-2.5">
                    {gradeRows.length} {gradeRows.length === 1 ? 'Row' : 'Rows'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="px-3 sm:px-5 pb-5">
                {/* Spreadsheet-style table */}
                <div className="overflow-x-auto rounded-lg border border-amber-200/40 shadow-sm">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                        <TableHead className="w-[130px] text-xs font-semibold text-white/90">
                          Grade
                        </TableHead>
                        <TableHead className="w-[100px] text-xs font-semibold text-white/90 text-right">
                          Packet Count
                        </TableHead>
                        <TableHead className="w-[130px] text-xs font-semibold text-white/90 text-right">
                          Source Wt (kg)
                        </TableHead>
                        <TableHead className="w-[130px] text-xs font-semibold text-white/90 text-right">
                          Received Wt (kg)
                        </TableHead>
                        <TableHead className="w-[110px] text-xs font-semibold text-white/90 text-right">
                          Wt Diff (kg)
                        </TableHead>
                        <TableHead className="w-[110px] text-xs font-semibold text-white/90 text-right">
                          Avg Wt/Pkt
                        </TableHead>
                        <TableHead className="w-[130px] text-xs font-semibold text-white/90 text-right">
                          Target Rate
                        </TableHead>
                        <TableHead className="w-[140px] text-xs font-semibold text-white/90 text-right">
                          Expected Value
                        </TableHead>
                        <TableHead className="w-[50px] text-xs font-semibold text-white/90 text-center">
                          &nbsp;
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {gradeRows.map((row, idx) => {
                        const weightDiff = calcWeightDiff(row)
                        const avgWt = calcAvgWtPerPacket(row)
                        const expectedVal = calcExpectedValue(row)

                        return (
                          <TableRow
                            key={row.id}
                            className={`group transition-colors ${
                              idx % 2 === 0
                                ? 'bg-amber-50/30'
                                : 'bg-white'
                            } hover:bg-amber-50/60`}
                          >
                            {/* Grade dropdown */}
                            <TableCell className="py-2">
                              <Select
                                value={row.grade}
                                onValueChange={(val) =>
                                  updateGradeRow(row.id, 'grade', val)
                                }
                              >
                                <SelectTrigger className="h-9 w-full text-sm border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-md">
                                  <SelectValue placeholder="Grade" />
                                </SelectTrigger>
                                <SelectContent>
                                  {grades
                                    .filter((g) => g.active)
                                    .map((g) => (
                                      <SelectItem key={g.id} value={g.name}>
                                        {g.name} &mdash; {g.description}
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </TableCell>

                            {/* Packet Count */}
                            <TableCell className="py-2">
                              <Input
                                type="number"
                                min={0}
                                value={row.packets || ''}
                                placeholder="0"
                                onChange={(e) =>
                                  updateGradeRow(
                                    row.id,
                                    'packets',
                                    Number(e.target.value) || 0
                                  )
                                }
                                className="h-9 text-right text-sm font-mono tabular-nums border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-md"
                              />
                            </TableCell>

                            {/* Source Weight */}
                            <TableCell className="py-2">
                              <Input
                                type="number"
                                min={0}
                                step={0.5}
                                value={row.sourceWeight || ''}
                                placeholder="0.0"
                                onChange={(e) =>
                                  updateGradeRow(
                                    row.id,
                                    'sourceWeight',
                                    Number(e.target.value) || 0
                                  )
                                }
                                className="h-9 text-right text-sm font-mono tabular-nums border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-md"
                              />
                            </TableCell>

                            {/* Received Weight */}
                            <TableCell className="py-2">
                              <Input
                                type="number"
                                min={0}
                                step={0.5}
                                value={row.receivedWeight || ''}
                                placeholder="0.0"
                                onChange={(e) =>
                                  updateGradeRow(
                                    row.id,
                                    'receivedWeight',
                                    Number(e.target.value) || 0
                                  )
                                }
                                className="h-9 text-right text-sm font-mono tabular-nums border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-md"
                              />
                            </TableCell>

                            {/* Weight Difference (auto) */}
                            <TableCell className="text-right py-2">
                              <span
                                className={`inline-flex items-center justify-center min-w-[60px] rounded-md px-2 py-1 text-sm font-semibold font-mono tabular-nums ${
                                  weightDiff > 0
                                    ? 'bg-red-50 text-red-600 ring-1 ring-red-200/50'
                                    : weightDiff < 0
                                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/50'
                                      : 'text-muted-foreground'
                                }`}
                              >
                                {weightDiff !== 0
                                  ? `${weightDiff > 0 ? '−' : '+'}${formatNum(Math.abs(weightDiff))}`
                                  : '—'}
                              </span>
                            </TableCell>

                            {/* Avg Weight / Packet (auto) */}
                            <TableCell className="text-right py-2">
                              <span className="inline-flex items-center justify-center min-w-[60px] rounded-md bg-emerald-50 text-emerald-700 font-semibold font-mono tabular-nums px-2 py-1 text-sm ring-1 ring-emerald-200/50">
                                {avgWt > 0 ? formatNum(avgWt) : '—'}
                              </span>
                            </TableCell>

                            {/* Target Rate */}
                            <TableCell className="py-2">
                              <div className="relative">
                                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">₹</span>
                                <Input
                                  type="number"
                                  min={0}
                                  step={0.5}
                                  value={row.targetRate || ''}
                                  placeholder="0.0"
                                  onChange={(e) =>
                                    updateGradeRow(
                                      row.id,
                                      'targetRate',
                                      Number(e.target.value) || 0
                                    )
                                  }
                                  className="h-9 text-right text-sm font-mono tabular-nums border-amber-200/60 focus:border-[#C4652A] focus:ring-[#C4652A]/20 rounded-md pl-5"
                                />
                              </div>
                            </TableCell>

                            {/* Expected Value (auto) */}
                            <TableCell className="text-right py-2">
                              <span className="inline-flex items-center justify-center min-w-[90px] rounded-md bg-emerald-50 text-emerald-700 font-semibold font-mono tabular-nums px-2 py-1 text-sm ring-1 ring-emerald-200/50">
                                {expectedVal > 0 ? formatINR(expectedVal) : '—'}
                              </span>
                            </TableCell>

                            {/* Remove button */}
                            <TableCell className="text-center py-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8 text-red-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all duration-200 rounded-md"
                                onClick={() => removeGradeRow(row.id)}
                                disabled={gradeRows.length <= 1}
                                aria-label="Remove row"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Add Grade Row Button */}
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={addGradeRow}
                    className="flex items-center gap-2 w-full justify-center rounded-lg border-2 border-dashed border-[#C4652A]/30 py-3 text-sm font-medium text-[#C4652A] transition-all hover:border-[#C4652A]/60 hover:bg-[#C4652A]/5 active:bg-[#C4652A]/10"
                  >
                    <Plus className="size-4" />
                    Add Grade Row
                  </button>
                </div>
              </CardContent>
            </div>
          </Card>

          {/* ── Consignment Summary Card ──────────────────────────────────── */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
            <div className="border-l-4 border-[#6B8E23]">
              <CardHeader className="pb-3 pt-5 px-6">
                <CardTitle className="text-base font-semibold text-[#3D2B1F] flex items-center gap-2.5">
                  <Calculator className="size-4.5 text-[#6B8E23]" />
                  Consignment Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {/* Total Packets */}
                  <div className="rounded-xl border border-amber-100/60 bg-amber-50/30 p-4 text-center">
                    <p className="text-xs font-medium text-[#8B4513]/70 mb-1.5">
                      Total Packets
                    </p>
                    <p className="text-2xl font-bold tabular-nums font-mono text-[#3D2B1F]">
                      {formatNum(totals.totalPackets)}
                    </p>
                  </div>

                  {/* Total Source Weight */}
                  <div className="rounded-xl border border-amber-100/60 bg-amber-50/30 p-4 text-center">
                    <p className="text-xs font-medium text-[#8B4513]/70 mb-1.5">
                      Total Source Weight
                    </p>
                    <p className="text-2xl font-bold tabular-nums font-mono text-[#3D2B1F]">
                      {formatNum(totals.totalSourceWeight)}{' '}
                      <span className="text-sm font-normal text-[#8B4513]/60">kg</span>
                    </p>
                  </div>

                  {/* Total Received Weight */}
                  <div className="rounded-xl border border-emerald-100/60 bg-emerald-50/30 p-4 text-center">
                    <p className="text-xs font-medium text-emerald-700/70 mb-1.5">
                      Total Received Weight
                    </p>
                    <p className="text-2xl font-bold tabular-nums font-mono text-emerald-700">
                      {formatNum(totals.totalReceivedWeight)}{' '}
                      <span className="text-sm font-normal text-emerald-600/60">kg</span>
                    </p>
                  </div>

                  {/* Total Weight Loss */}
                  <div className="rounded-xl border border-red-100/60 bg-red-50/30 p-4 text-center">
                    <p className="text-xs font-medium text-red-600/70 mb-1.5">
                      Total Weight Loss
                    </p>
                    <p className="text-2xl font-bold tabular-nums font-mono text-red-600">
                      {formatNum(totals.totalWeightLoss)}{' '}
                      <span className="text-sm font-normal text-red-500/60">kg</span>
                    </p>
                  </div>

                  {/* Expected Value */}
                  <div className="rounded-xl border border-[#D4A03C]/30 bg-[#D4A03C]/10 p-4 text-center">
                    <p className="text-xs font-medium text-[#8B4513]/70 mb-1.5">
                      Expected Value
                    </p>
                    <p className="text-2xl font-bold tabular-nums font-mono text-[#8B4513]">
                      {formatINR(totals.expectedValue)}
                    </p>
                  </div>

                  {/* Estimated Commission */}
                  <div className="rounded-xl border border-[#6B8E23]/30 bg-[#6B8E23]/10 p-4 text-center">
                    <p className="text-xs font-medium text-[#6B8E23]/70 mb-1.5">
                      Est. Commission ({totals.commissionPct}%)
                    </p>
                    <p className="text-2xl font-bold tabular-nums font-mono text-[#6B8E23]">
                      {formatINR(totals.estimatedCommission)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </div>
          </Card>

          {/* ── Attachments Card ──────────────────────────────────────────── */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
            <div className="border-l-4 border-[#CD853F]">
              <CardHeader className="pb-3 pt-5 px-6">
                <CardTitle className="text-base font-semibold text-[#3D2B1F] flex items-center gap-2.5">
                  <Upload className="size-4.5 text-[#CD853F]" />
                  Attachments
                </CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Lorry Receipt */}
                  <FileUploadArea label="Lorry Receipt" id="lorry-receipt" icon={<FileCheck className="size-5 text-[#CD853F]/50" />} />

                  {/* Supplier Slip */}
                  <FileUploadArea label="Supplier Slip" id="supplier-slip" icon={<FileText className="size-5 text-[#CD853F]/50" />} />

                  {/* Photos */}
                  <FileUploadArea label="Photos" id="photos" multiple icon={<ImageIcon className="size-5 text-[#CD853F]/50" />} />
                </div>
              </CardContent>
            </div>
          </Card>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════
            RIGHT SIDE — Summary Cards (35%)
            ═══════════════════════════════════════════════════════════════════ */}
        <div className="w-full lg:w-[35%] space-y-6">

          {/* ── Supplier History Card ──────────────────────────────────────── */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
            <div className="border-l-4 border-[#D4A03C]">
              <CardHeader className="pb-3 pt-5 px-5">
                <CardTitle className="text-base font-semibold text-[#3D2B1F] flex items-center gap-2.5">
                  <TrendingUp className="size-4.5 text-[#D4A03C]" />
                  Supplier History
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                {selectedSupplier ? (
                  <div className="space-y-4">
                    {/* Supplier name & place badge */}
                    <div>
                      <p className="text-lg font-bold text-[#3D2B1F]">
                        {selectedSupplier.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge
                          variant="outline"
                          className="text-xs font-medium bg-[#3D2B1F]/5 text-[#3D2B1F] border-[#3D2B1F]/10"
                        >
                          📍 {selectedSupplier.place}
                        </Badge>
                        <Badge
                          className="text-xs font-semibold bg-[#6B8E23]/10 text-[#6B8E23] border-[#6B8E23]/20 hover:bg-[#6B8E23]/15"
                          variant="outline"
                        >
                          <Percent className="size-3 mr-0.5" />
                          {selectedSupplier.commissionPct}% Commission
                        </Badge>
                      </div>
                    </div>

                    <Separator className="bg-amber-100/60" />

                    {/* Key figures */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between rounded-lg bg-red-50/50 px-3 py-2.5 border border-red-100/60">
                        <span className="text-sm text-red-700/70 font-medium">
                          Previous Outstanding
                        </span>
                        <span className="text-sm font-bold font-mono tabular-nums text-red-600">
                          {formatINR(previousOutstanding)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-emerald-50/50 px-3 py-2.5 border border-emerald-100/60">
                        <span className="text-sm text-emerald-700/70 font-medium">
                          Average Commission
                        </span>
                        <span className="text-sm font-bold font-mono tabular-nums text-[#6B8E23]">
                          {formatINR(avgCommission)}
                        </span>
                      </div>
                    </div>

                    <Separator className="bg-amber-100/60" />

                    {/* Last 5 Consignments table */}
                    <div>
                      <p className="text-xs font-semibold text-[#3D2B1F]/60 mb-2.5 uppercase tracking-wider">
                        Last 5 Consignments
                      </p>
                      {supplierConsignments.length > 0 ? (
                        <div className="overflow-x-auto rounded-lg border border-amber-200/40">
                          <Table>
                            <TableHeader>
                              <TableRow className="bg-[#3D2B1F]/5 hover:bg-[#3D2B1F]/5">
                                <TableHead className="text-[11px] font-semibold text-[#3D2B1F]/70 py-2">
                                  Con. No
                                </TableHead>
                                <TableHead className="text-[11px] font-semibold text-[#3D2B1F]/70 py-2">
                                  Date
                                </TableHead>
                                <TableHead className="text-[11px] font-semibold text-[#3D2B1F]/70 py-2 text-right">
                                  Value
                                </TableHead>
                                <TableHead className="text-[11px] font-semibold text-[#3D2B1F]/70 py-2 text-right">
                                  Comm.
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {supplierConsignments.map((c, i) => (
                                <TableRow
                                  key={c.id}
                                  className={i % 2 === 0 ? 'bg-amber-50/20' : 'bg-white'}
                                >
                                  <TableCell className="text-xs font-mono font-medium text-[#3D2B1F] py-2">
                                    {c.id.replace('CON-2026-', '#')}
                                  </TableCell>
                                  <TableCell className="text-xs py-2 text-[#3D2B1F]/70">
                                    {new Date(c.date).toLocaleDateString('en-IN', {
                                      day: '2-digit',
                                      month: 'short',
                                    })}
                                  </TableCell>
                                  <TableCell className="text-xs text-right font-medium font-mono tabular-nums py-2 text-[#3D2B1F]">
                                    {formatINR(c.expectedValue)}
                                  </TableCell>
                                  <TableCell className="text-xs text-right font-medium font-mono tabular-nums text-[#6B8E23] py-2">
                                    {formatINR(c.estimatedCommission)}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      ) : (
                        <div className="rounded-lg border border-dashed border-amber-200/50 p-5 text-center">
                          <FileText className="size-6 text-amber-200 mx-auto mb-2" />
                          <p className="text-xs text-muted-foreground">
                            No previous consignments found
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <div className="size-14 rounded-xl bg-[#C4652A]/5 flex items-center justify-center mb-3">
                      <UserCircle className="size-7 text-[#C4652A]/30" />
                    </div>
                    <p className="text-sm font-medium text-[#3D2B1F]/40">
                      Select a supplier to view
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Their history will appear here
                    </p>
                  </div>
                )}
              </CardContent>
            </div>
          </Card>

          {/* ── Quick Stats Card ──────────────────────────────────────────── */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
            <div className="border-l-4 border-[#C4652A]">
              <CardHeader className="pb-3 pt-5 px-5">
                <CardTitle className="text-base font-semibold text-[#3D2B1F] flex items-center gap-2.5">
                  <BarChart3 className="size-4.5 text-[#C4652A]" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className="space-y-3">
                  <div className="flex items-center gap-3.5 rounded-xl border border-amber-100/60 bg-amber-50/20 p-3.5">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C4652A] to-[#8B4513]">
                      <Package className="size-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[#3D2B1F]/50 font-medium">
                        Total Consignments This Month
                      </p>
                      <p className="text-xl font-bold tabular-nums font-mono text-[#3D2B1F]">
                        {quickStats.totalConsignments}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 rounded-xl border border-red-100/60 bg-red-50/20 p-3.5">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-red-700">
                      <ArrowDown className="size-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-red-600/50 font-medium">
                        Average Weight Loss
                      </p>
                      <p className="text-xl font-bold tabular-nums font-mono text-red-600">
                        {quickStats.avgWeightLossPct.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 rounded-xl border border-[#6B8E23]/20 bg-[#6B8E23]/5 p-3.5">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6B8E23] to-[#4a6b10]">
                      <IndianRupee className="size-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[#6B8E23]/50 font-medium">
                        Average Commission Rate
                      </p>
                      <p className="text-xl font-bold tabular-nums font-mono text-[#6B8E23]">
                        {quickStats.avgCommissionRate.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </div>
          </Card>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          STICKY BOTTOM ACTION BAR
          ══════════════════════════════════════════════════════════════════════ */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-amber-200/40 bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 max-w-[1600px] mx-auto">
          {/* Left summary */}
          <div className="flex items-center gap-3">
            <Badge className="font-mono text-xs bg-[#3D2B1F]/5 text-[#3D2B1F] border-[#3D2B1F]/10 hover:bg-[#3D2B1F]/10 px-2.5 py-1">
              {consignmentNo}
            </Badge>
            <Separator orientation="vertical" className="h-5 bg-amber-200/50" />
            <span className="text-sm font-semibold text-[#8B4513] font-mono tabular-nums">
              Expected: {formatINR(totals.expectedValue)}
            </span>
            <Separator orientation="vertical" className="h-5 bg-amber-200/50 hidden sm:block" />
            <span className="text-sm text-[#6B8E23] font-medium hidden sm:inline font-mono tabular-nums">
              Commission: {formatINR(totals.estimatedCommission)}
            </span>
          </div>

          {/* Right actions */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="ghost"
              className="gap-1.5 text-muted-foreground hover:text-[#3D2B1F] rounded-lg"
              onClick={handleCancel}
            >
              <X className="size-4" />
              Cancel
            </Button>
            <Button
              variant="outline"
              className="gap-1.5 border-[#8B4513]/30 text-[#8B4513] hover:bg-[#8B4513]/5 rounded-lg"
              onClick={handleSaveAndNew}
            >
              <Save className="size-4" />
              Save &amp; New
            </Button>
            <Button
              variant="outline"
              className="gap-1.5 border-[#8B4513]/30 text-[#8B4513] hover:bg-[#8B4513]/5 rounded-lg"
              onClick={handleSave}
            >
              <Printer className="size-4" />
              Save &amp; Print
            </Button>
            <Button
              className="gap-1.5 bg-gradient-to-r from-[#8B4513] to-[#C4652A] hover:from-[#7a3c11] hover:to-[#b35a25] text-white shadow-md rounded-lg px-5 h-10 font-semibold"
              onClick={handleSave}
            >
              <Save className="size-4" />
              Save Consignment
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── File Upload Sub-component ────────────────────────────────────────────────

function FileUploadArea({
  label,
  id,
  multiple = false,
  icon,
}) {
  const [isDragging, setIsDragging] = useState(false)
  const [files, setFiles] = useState([])

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => setIsDragging(false)

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const dropped = Array.from(e.dataTransfer.files)
    setFiles((prev) => (multiple ? [...prev, ...dropped] : dropped))
  }

  const handleChange = (e) => {
    const selected = e.target.files ? Array.from(e.target.files) : []
    setFiles((prev) => (multiple ? [...prev, ...selected] : selected))
  }

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-[#3D2B1F]">{label}</Label>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 transition-all cursor-pointer min-h-[100px] ${
          isDragging
            ? 'border-[#C4652A] bg-[#C4652A]/5 scale-[1.02]'
            : 'border-[#CD853F]/25 hover:border-[#C4652A] hover:bg-[#C4652A]/3'
        }`}
      >
        {icon || <Upload className="size-6 text-[#CD853F]/40 mb-1.5" />}
        <p className="text-xs text-muted-foreground text-center mt-1.5">
          <span className="font-medium text-[#C4652A]">Click to upload</span>{' '}
          or drag &amp; drop
        </p>
        <input
          type="file"
          id={id}
          name={id}
          multiple={multiple}
          onChange={handleChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
      {files.length > 0 && (
        <div className="space-y-1">
          {files.map((f, i) => (
            <div
              key={`${f.name}-${i}`}
              className="flex items-center justify-between rounded-lg bg-[#C4652A]/5 px-2.5 py-1.5"
            >
              <span className="text-xs truncate max-w-[140px] text-[#3D2B1F]/70">{f.name}</span>
              <Button
                variant="ghost"
                size="icon"
                className="size-5 text-muted-foreground hover:text-red-500"
                onClick={() => removeFile(i)}
              >
                <X className="size-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
