
import React, { useState, useMemo, useCallback, useRef } from 'react'
import {
  Plus, Trash2, Save, Search, Receipt, Upload, Paperclip,
  ChevronDown, ChevronUp, Edit3, X, IndianRupee, TrendingUp,
  BarChart3, Activity, FileText, CalendarDays, Package, Filter,
  Wallet, CircleDollarSign, Hash, ArrowUpRight,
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
import {
  Collapsible, CollapsibleContent, CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'

import { expenses, consignments, expenseTypes } from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'
import { useTranslation } from '@/lib/i18n/use-translation'

// ── Types ──────────────────────────────────────────────────────────────────

// ── Helpers ────────────────────────────────────────────────────────────────

const formatINR = (n) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })

const formatINRDecimal = (n) =>
  '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const todayStr = () => new Date().toISOString().split('T')[0]

let quickRowCounter = 0
const newQuickRowId = () => `qrow-${++quickRowCounter}`

const createEmptyQuickRow = () => ({
  id: newQuickRowId(),
  expenseType: '',
  amount: 0,
  paidTo: '',
  notes: '',
})

const categoryColors = {
  Handling:     { bg: 'bg-amber-50',   text: 'text-amber-800',   border: 'border-amber-200',   dot: 'bg-amber-500' },
  Logistics:    { bg: 'bg-sky-50',     text: 'text-sky-800',     border: 'border-sky-200',     dot: 'bg-sky-500' },
  Wages:        { bg: 'bg-orange-50',  text: 'text-orange-800',  border: 'border-orange-200',  dot: 'bg-orange-500' },
  Loss:         { bg: 'bg-red-50',     text: 'text-red-800',     border: 'border-red-200',     dot: 'bg-red-500' },
  Packaging:    { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200', dot: 'bg-emerald-500' },
  Administrative:{ bg: 'bg-violet-50', text: 'text-violet-800',  border: 'border-violet-200',  dot: 'bg-violet-500' },
  General:      { bg: 'bg-stone-50',   text: 'text-stone-800',   border: 'border-stone-200',   dot: 'bg-stone-500' },
  Other:        { bg: 'bg-gray-50',    text: 'text-gray-800',    border: 'border-gray-200',    dot: 'bg-gray-500' },
}

const getExpenseCategory = (typeName) => {
  const found = expenseTypes.find((e) => e.name === typeName)
  return found?.category ?? 'Other'
}

const getCategoryStyle = (typeName) => {
  const cat = getExpenseCategory(typeName)
  return categoryColors[cat] || categoryColors.Other
}

const getHindiName = (typeName) => {
  const found = expenseTypes.find((e) => e.name === typeName)
  return found?.hindiName ?? typeName
}

// ── File Upload Sub-component ─────────────────────────────────────────────

function FileUploadArea({  id, label, t  }) {
  const [dragActive, setDragActive] = useState(false)
  const [fileName, setFileName] = useState(null)
  const inputRef = useRef(null)

  const handleDrag = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(e.type === 'dragenter' || e.type === 'dragover')
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files?.[0]) setFileName(e.dataTransfer.files[0].name)
  }, [])

  const handleChange = useCallback((e) => {
    if (e.target.files?.[0]) setFileName(e.target.files[0].name)
  }, [])

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-all cursor-pointer ${
        dragActive ? 'border-[#C4652A] bg-amber-50 scale-[1.01]' :
        fileName ? 'border-emerald-400 bg-emerald-50/50' :
        'border-amber-200/40 hover:border-[#C4652A] hover:bg-amber-50/30'
      }`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input ref={inputRef} id={id} type="file" className="hidden" onChange={handleChange} accept="image/*,.pdf" />
      {fileName ? (
        <>
          <Paperclip className="size-5 text-emerald-600 mb-1.5" />
          <p className="text-xs font-medium text-emerald-700 text-center truncate max-w-full">{fileName}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">{t('common.close')}</p>
        </>
      ) : (
        <>
          <Upload className="size-5 text-[#8B4513]/40 mb-1.5" />
          <p className="text-xs font-medium text-muted-foreground text-center">{label}</p>
          <p className="text-[10px] text-muted-foreground/60 mt-0.5">{t('common.search')}</p>
        </>
      )}
    </div>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────

export default function ExpenseEntry() {
  const { currentUser } = useAppStore()
  const t = useTranslation()

  const [expenseList, setExpenseList] = useState(() =>
    expenses.map((e) => ({ ...e, addedBy: currentUser?.name ?? 'Admin' }))
  )

  const [tab, setTab] = useState('list')

  // Filter state
  const [filterConsignment, setFilterConsignment] = useState('all')
  const [filterExpenseType, setFilterExpenseType] = useState('all')
  const [filterDateFrom, setFilterDateFrom] = useState('')
  const [filterDateTo, setFilterDateTo] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  // Add Expense Form state
  const [formDate, setFormDate] = useState(todayStr())
  const [formConsignmentId, setFormConsignmentId] = useState('')
  const [formExpenseType, setFormExpenseType] = useState('')
  const [formAmount, setFormAmount] = useState('')
  const [formPaidTo, setFormPaidTo] = useState('')
  const [formNotes, setFormNotes] = useState('')

  // Edit state
  const [editingId, setEditingId] = useState(null)
  const [editDate, setEditDate] = useState('')
  const [editConsignmentId, setEditConsignmentId] = useState('')
  const [editExpenseType, setEditExpenseType] = useState('')
  const [editAmount, setEditAmount] = useState('')
  const [editPaidTo, setEditPaidTo] = useState('')
  const [editNotes, setEditNotes] = useState('')

  // Quick Add state
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [quickConsignmentId, setQuickConsignmentId] = useState('')
  const [quickRows, setQuickRows] = useState([createEmptyQuickRow()])

  // Selected consignment for form
  const selectedConsignment = useMemo(
    () => consignments.find((c) => c.id === formConsignmentId),
    [formConsignmentId]
  )

  // Filtered expenses
  const filteredExpenses = useMemo(() => {
    let result = [...expenseList]
    if (filterConsignment !== 'all') result = result.filter((e) => e.consignmentId === filterConsignment)
    if (filterExpenseType !== 'all') result = result.filter((e) => e.expenseType === filterExpenseType)
    if (filterDateFrom) result = result.filter((e) => e.date >= filterDateFrom)
    if (filterDateTo) result = result.filter((e) => e.date <= filterDateTo)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (e) =>
          e.consignmentId.toLowerCase().includes(q) ||
          e.expenseType.toLowerCase().includes(q) ||
          e.paidTo.toLowerCase().includes(q) ||
          e.notes.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q)
      )
    }
    result.sort((a, b) => {
      const dateDiff = b.date.localeCompare(a.date)
      if (dateDiff !== 0) return dateDiff
      return b.id.localeCompare(a.id)
    })
    return result
  }, [expenseList, filterConsignment, filterExpenseType, filterDateFrom, filterDateTo, searchQuery])

  // Summary calculations
  const summary = useMemo(() => {
    const totalExpenses = expenseList.reduce((s, e) => s + e.amount, 0)
    const totalReceivedWeight = consignments.reduce((s, c) => s + c.totalReceivedWeight, 0)
    const totalPackets = consignments.reduce((s, c) => s + c.totalPackets, 0)
    const expensePerKg = totalReceivedWeight > 0 ? totalExpenses / totalReceivedWeight : 0
    const expensePerPacket = totalPackets > 0 ? totalExpenses / totalPackets : 0
    return { totalExpenses, expensePerKg, expensePerPacket, numEntries: expenseList.length }
  }, [expenseList])

  // Expense breakdown by category
  const categoryBreakdown = useMemo(() => {
    const map = {}
    expenseList.forEach((e) => {
      const cat = getExpenseCategory(e.expenseType)
      map[cat] = (map[cat] || 0) + e.amount
    })
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, amount]) => ({
        category: cat,
        amount,
        pct: summary.totalExpenses > 0 ? (amount / summary.totalExpenses) * 100 : 0,
        style: categoryColors[cat] || categoryColors.Other,
      }))
  }, [expenseList, summary.totalExpenses])

  // Consignment-wise expenses
  const consignmentBreakdown = useMemo(() => {
    const map = {}
    expenseList.forEach((e) => {
      map[e.consignmentId] = (map[e.consignmentId] || 0) + e.amount
    })
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([conId, amount]) => {
        const con = consignments.find((c) => c.id === conId)
        return { consignmentId: conId, supplierName: con?.supplierName || '', amount }
      })
  }, [expenseList])

  // Recent activity
  const recentActivity = useMemo(() => {
    return [...expenseList]
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
      .slice(0, 5)
  }, [expenseList])

  // Form handlers
  const resetForm = useCallback(() => {
    setFormDate(todayStr())
    setFormConsignmentId('')
    setFormExpenseType('')
    setFormAmount('')
    setFormPaidTo('')
    setFormNotes('')
  }, [])

  const handleAddExpense = useCallback(() => {
    if (!formConsignmentId || !formExpenseType || !formAmount) return
    const newId = `EXP-${String(expenseList.length + 1).padStart(3, '0')}`
    const newExpense = {
      id: newId,
      date: formDate,
      consignmentId: formConsignmentId,
      expenseType: formExpenseType,
      amount: Number(formAmount),
      paidTo: formPaidTo,
      notes: formNotes,
      attachment: false,
      addedBy: currentUser?.name ?? 'Admin',
    }
    setExpenseList((prev) => [...prev, newExpense])
    resetForm()
  }, [formDate, formConsignmentId, formExpenseType, formAmount, formPaidTo, formNotes, expenseList.length, currentUser, resetForm])

  const handleDelete = useCallback((id) => {
    setExpenseList((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const handleEditStart = useCallback((expense) => {
    setEditingId(expense.id)
    setEditDate(expense.date)
    setEditConsignmentId(expense.consignmentId)
    setEditExpenseType(expense.expenseType)
    setEditAmount(expense.amount)
    setEditPaidTo(expense.paidTo)
    setEditNotes(expense.notes)
  }, [])

  const handleEditSave = useCallback(
    (id) => {
      setExpenseList((prev) =>
        prev.map((e) =>
          e.id === id
            ? { ...e, date: editDate, consignmentId: editConsignmentId, expenseType: editExpenseType, amount: Number(editAmount), paidTo: editPaidTo, notes: editNotes }
            : e
        )
      )
      setEditingId(null)
    },
    [editDate, editConsignmentId, editExpenseType, editAmount, editPaidTo, editNotes]
  )

  const handleEditCancel = useCallback(() => { setEditingId(null) }, [])

  // Quick Add handlers
  const updateQuickRow = useCallback((id, field, value) => {
    setQuickRows((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)))
  }, [])

  const addQuickRow = useCallback(() => { setQuickRows((prev) => [...prev, createEmptyQuickRow()]) }, [])

  const removeQuickRow = useCallback((id) => {
    setQuickRows((prev) => (prev.length <= 1 ? prev : prev.filter((row) => row.id !== id)))
  }, [])

  const handleQuickSave = useCallback(() => {
    if (!quickConsignmentId) return
    const validRows = quickRows.filter((r) => r.expenseType && r.amount > 0)
    if (validRows.length === 0) return
    const newExpenses = validRows.map((row, idx) => ({
      id: `EXP-${String(expenseList.length + idx + 1).padStart(3, '0')}`,
      date: todayStr(),
      consignmentId: quickConsignmentId,
      expenseType: row.expenseType,
      amount: row.amount,
      paidTo: row.paidTo,
      notes: row.notes,
      attachment: false,
      addedBy: currentUser?.name ?? 'Admin',
    }))
    setExpenseList((prev) => [...prev, ...newExpenses])
    setQuickRows([createEmptyQuickRow()])
    setQuickConsignmentId('')
    setQuickAddOpen(false)
  }, [quickConsignmentId, quickRows, expenseList.length, currentUser])

  // ────────────────────────────────────────────────────────────────────────
  // RENDER
  // ────────────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#C4652A] to-[#D4A03C] shadow-lg shadow-[#C4652A]/20">
            <Receipt className="size-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {t('expense.title')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t('app.companyName')} &mdash; {t('expense.expenseSummary')}
            </p>
          </div>
        </div>
        <Badge variant="outline" className="w-fit gap-1.5 text-xs border-amber-200 text-amber-800 bg-amber-50/50 px-3 py-1.5">
          <span className="size-2 rounded-full bg-[#C4652A] animate-pulse" />
          {summary.numEntries} {t('common.entries')} &middot; {formatINR(summary.totalExpenses)}
        </Badge>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────── */}
      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList className="bg-amber-50/60 border border-amber-100/60 p-1">
          <TabsTrigger value="list" className="gap-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#3D2B1F] data-[state=active]:to-[#8B4513] data-[state=active]:text-white data-[state=active]:shadow-md rounded-md px-4">
            <Receipt className="size-4" />
            {t('expense.expenseList')}
          </TabsTrigger>
          <TabsTrigger value="add" className="gap-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#3D2B1F] data-[state=active]:to-[#8B4513] data-[state=active]:text-white data-[state=active]:shadow-md rounded-md px-4">
            <Plus className="size-4" />
            {t('expense.addExpense')}
          </TabsTrigger>
        </TabsList>

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 1 — EXPENSE LIST
            ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="list" className="space-y-4">
          {/* Filters Card */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Filter className="size-4 text-[#8B4513]" />
                <span className="text-sm font-semibold text-[#3D2B1F]">{t('common.filter')} & {t('common.search')}</span>
              </div>
              <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
                <div className="w-full sm:w-auto flex-1 space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('common.search')}</Label>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="{t('expense.searchExpense')}" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="h-9 pl-9 border-amber-200/60 focus-visible:ring-[#C4652A]/30" />
                  </div>
                </div>
                <div className="w-full sm:w-[180px] space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('challan.consignmentRef')}</Label>
                  <Select value={filterConsignment} onValueChange={setFilterConsignment}>
                    <SelectTrigger className="h-9 border-amber-200/60"><SelectValue placeholder={t("common.all")} /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("common.all")} {t("challan.consignmentRef")}</SelectItem>
                      {consignments.map((c) => (<SelectItem key={c.id} value={c.id}>{c.id}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-full sm:w-[180px] space-y-1.5">
                  <Label className="text-[11px] font-medium text-muted-foreground">{t('expense.category')}</Label>
                  <Select value={filterExpenseType} onValueChange={setFilterExpenseType}>
                    <SelectTrigger className="h-9 border-amber-200/60"><SelectValue placeholder={t("common.all")} /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('common.all')} {t('expense.category')}</SelectItem>
                      {expenseTypes.map((et) => (<SelectItem key={et.id} value={et.name}>{et.name} ({et.hindiName})</SelectItem>))}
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
                <Button variant="ghost" size="sm" className="h-9 gap-1 text-muted-foreground hover:bg-amber-50" onClick={() => { setFilterConsignment('all'); setFilterExpenseType('all'); setFilterDateFrom(''); setFilterDateTo(''); setSearchQuery('') }}>
                  <X className="size-3.5" /> {t('common.clear')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Expense Table */}
          <Card className="rounded-xl border border-amber-100/60 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                    <TableHead className="text-white font-semibold text-xs">{t('common.date')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('challan.consignmentRef')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('expense.category')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-right">{t('common.amount')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs">{t('expense.paidTo')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs hidden lg:table-cell">{t('common.notes')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center">{t('expense.billNumber')}</TableHead>
                    <TableHead className="text-white font-semibold text-xs text-center">{t('common.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredExpenses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                        <div className="flex flex-col items-center gap-2">
                          <Receipt className="size-8 text-muted-foreground/30" />
                          <p className="text-sm">{t('expense.noExpenses')}</p>
                          <p className="text-xs text-muted-foreground/60">{t('expense.noExpenses')}</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredExpenses.map((exp, idx) => {
                      const isEditing = editingId === exp.id
                      const style = getCategoryStyle(exp.expenseType)
                      const consignment = consignments.find((c) => c.id === exp.consignmentId)
                      const hindiName = getHindiName(exp.expenseType)

                      if (isEditing) {
                        return (
                          <TableRow key={exp.id} className="bg-amber-50/50">
                            <TableCell><Input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} className="h-8 text-xs border-amber-200/60" /></TableCell>
                            <TableCell>
                              <Select value={editConsignmentId} onValueChange={setEditConsignmentId}>
                                <SelectTrigger className="h-8 text-xs border-amber-200/60"><SelectValue /></SelectTrigger>
                                <SelectContent>{consignments.map((c) => (<SelectItem key={c.id} value={c.id}>{c.id}</SelectItem>))}</SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell>
                              <Select value={editExpenseType} onValueChange={setEditExpenseType}>
                                <SelectTrigger className="h-8 text-xs border-amber-200/60"><SelectValue /></SelectTrigger>
                                <SelectContent>{expenseTypes.map((et) => (<SelectItem key={et.id} value={et.name}>{et.name} ({et.hindiName})</SelectItem>))}</SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell><Input type="number" value={editAmount || ''} onChange={(e) => setEditAmount(Number(e.target.value) || '')} className="h-8 text-xs text-right font-mono tabular-nums border-amber-200/60" /></TableCell>
                            <TableCell><Input value={editPaidTo} onChange={(e) => setEditPaidTo(e.target.value)} className="h-8 text-xs border-amber-200/60" /></TableCell>
                            <TableCell className="hidden lg:table-cell"><Input value={editNotes} onChange={(e) => setEditNotes(e.target.value)} className="h-8 text-xs border-amber-200/60" /></TableCell>
                            <TableCell className="text-center">{exp.attachment ? <Paperclip className="size-4 mx-auto text-emerald-600" /> : <span className="text-muted-foreground/30">—</span>}</TableCell>
                            <TableCell className="text-center">
                              <div className="flex items-center justify-center gap-0.5">
                                <Button variant="ghost" size="icon" className="size-7 text-emerald-600 hover:bg-emerald-50" onClick={() => handleEditSave(exp.id)}><Save className="size-3.5" /></Button>
                                <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:bg-muted" onClick={handleEditCancel}><X className="size-3.5" /></Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      }

                      return (
                        <TableRow key={exp.id} className={`group transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'} hover:bg-amber-50/40`}>
                          <TableCell className="text-xs font-medium text-muted-foreground">
                            {new Date(exp.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="text-xs font-mono font-semibold text-[#3D2B1F]">{exp.consignmentId}</span>
                              <span className="text-[10px] text-muted-foreground">{consignment?.supplierName ?? ''}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={`text-[10px] font-medium px-2 py-0.5 gap-1 ${style.bg} ${style.text} ${style.border}`}>
                              <span className={`size-1.5 rounded-full ${style.dot}`} />
                              {exp.expenseType} <span className="opacity-70">({hindiName})</span>
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-sm font-bold font-mono tabular-nums text-[#3D2B1F]">{formatINR(exp.amount)}</span>
                          </TableCell>
                          <TableCell className="text-xs text-foreground">{exp.paidTo}</TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate hidden lg:table-cell">{exp.notes || '—'}</TableCell>
                          <TableCell className="text-center">
                            {exp.attachment ? (
                              <Badge variant="outline" className="gap-1 text-[10px] px-1.5 py-0 bg-emerald-50 text-emerald-700 border-emerald-200">
                                <Paperclip className="size-3" /> {t('expense.billNumber')}
                              </Badge>
                            ) : <span className="text-muted-foreground/30">—</span>}
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="ghost" size="icon" className="size-7 text-[#8B4513] hover:bg-amber-50" onClick={() => handleEditStart(exp)}><Edit3 className="size-3.5" /></Button>
                              <Button variant="ghost" size="icon" className="size-7 text-red-500 hover:bg-red-50" onClick={() => handleDelete(exp.id)}><Trash2 className="size-3.5" /></Button>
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

          {/* ── Summary Stat Cards ──────────────────────────────────────── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="rounded-xl border border-amber-100/60 shadow-sm bg-gradient-to-br from-amber-50/60 to-orange-50/40 hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-amber-200/60">
                  <IndianRupee className="size-5 text-amber-700" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">{t('expense.totalExpenses')}</p>
                  <p className="text-xl font-bold font-mono tabular-nums text-amber-800">{formatINR(summary.totalExpenses)}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-xl border border-amber-100/60 shadow-sm bg-gradient-to-br from-orange-50/40 to-amber-50/30 hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-100 to-orange-200/60">
                  <TrendingUp className="size-5 text-orange-700" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">{t('expense.expenseSummary')} / Kg</p>
                  <p className="text-xl font-bold font-mono tabular-nums text-orange-800">{formatINRDecimal(summary.expensePerKg)}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-xl border border-amber-100/60 shadow-sm bg-gradient-to-br from-stone-50/60 to-amber-50/30 hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-stone-100 to-stone-200/60">
                  <Package className="size-5 text-stone-700" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">{t('expense.expenseSummary')} / {t('stock.totalBags')}</p>
                  <p className="text-xl font-bold font-mono tabular-nums text-stone-800">{formatINRDecimal(summary.expensePerPacket)}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-xl border border-amber-100/60 shadow-sm bg-gradient-to-br from-emerald-50/40 to-green-50/30 hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200/60">
                  <BarChart3 className="size-5 text-emerald-700" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">{t('common.entries')}</p>
                  <p className="text-xl font-bold font-mono tabular-nums text-emerald-800">{summary.numEntries}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 2 — ADD EXPENSE
            ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="add" className="space-y-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* ── Left: Main Form (65%) ────────────────────────────────── */}
            <div className="w-full lg:w-[65%] space-y-5">
              {/* Expense Details Card */}
              <Card className="rounded-xl border border-amber-100/60 shadow-sm">
                <CardHeader className="pb-3 border-b border-amber-100/40 bg-gradient-to-r from-amber-50/40 to-orange-50/20 rounded-t-xl">
                  <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-[#C4652A]" />
                    <CardTitle className="text-base text-[#3D2B1F]">{t('expense.expenseSummary')}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <CalendarDays className="size-3" /> {t('common.date')} <span className="text-red-400">*</span>
                      </Label>
                      <Input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <Package className="size-3" /> {t('challan.consignmentRef')} <span className="text-red-400">*</span>
                      </Label>
                      <Select value={formConsignmentId} onValueChange={setFormConsignmentId}>
                        <SelectTrigger className="w-full h-10 border-amber-200/60">
                          <SelectValue placeholder="{t('challan.consignmentRef')}" />
                        </SelectTrigger>
                        <SelectContent>
                          {consignments.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              <span className="font-mono">{c.id}</span>
                              <span className="text-muted-foreground ml-2">— {c.supplierName}</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {selectedConsignment && (
                        <p className="text-[11px] text-muted-foreground mt-1">
                          {selectedConsignment.supplierName} &middot; {selectedConsignment.place} &middot; {selectedConsignment.totalReceivedWeight.toLocaleString('en-IN')} kg
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">{t('expense.category')} <span className="text-red-400">*</span></Label>
                      <Select value={formExpenseType} onValueChange={setFormExpenseType}>
                        <SelectTrigger className="w-full h-10 border-amber-200/60">
                          <SelectValue placeholder="{t('expense.category')}" />
                        </SelectTrigger>
                        <SelectContent>
                          {expenseTypes.map((et) => (
                            <SelectItem key={et.id} value={et.name}>
                              <span>{et.name} ({et.hindiName})</span>
                              <span className="text-muted-foreground ml-2 text-xs">— {et.category}</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">{t('common.amount')} <span className="text-red-400">*</span></Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-bold text-[#C4652A]">₹</span>
                        <Input
                          type="number"
                          value={formAmount || ''}
                          onChange={(e) => setFormAmount(Number(e.target.value) || '')}
                          className="h-12 pl-8 text-xl font-bold font-mono tabular-nums border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                          placeholder="0"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">{t('expense.paidTo')}</Label>
                      <Input value={formPaidTo} onChange={(e) => setFormPaidTo(e.target.value)} className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30" placeholder="{t('expense.paidTo')}" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">{t('common.notes')}</Label>
                      <Input value={formNotes} onChange={(e) => setFormNotes(e.target.value)} className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30" placeholder="{t('common.notes')}" />
                    </div>
                  </div>

                  {/* Upload area */}
                  <div className="mt-5">
                    <Label className="text-xs font-medium text-muted-foreground mb-2 block">{t('expense.uploadBill')}</Label>
                    <FileUploadArea id="expense-attachment" label={t("expense.uploadBill")} t={t} />
                  </div>

                  {/* Save button */}
                  <div className="mt-5 flex gap-3">
                    <Button className="gap-1.5 bg-gradient-to-r from-[#8B4513] to-[#C4652A] text-white shadow-md shadow-[#C4652A]/20 hover:scale-[1.02] transition-transform border-0 h-10 px-6" onClick={handleAddExpense} disabled={!formConsignmentId || !formExpenseType || !formAmount}>
                      <Save className="size-4" /> {t('common.save')}
                    </Button>
                    <Button variant="outline" className="border-amber-200/60 text-[#8B4513] hover:bg-amber-50 h-10" onClick={resetForm}>
                      {t('common.reset')}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Add Collapsible */}
              <Collapsible open={quickAddOpen} onOpenChange={setQuickAddOpen}>
                <Card className="rounded-xl border border-amber-100/60 shadow-sm">
                  <CollapsibleTrigger asChild>
                    <CardHeader className="pb-0 cursor-pointer hover:bg-amber-50/30 transition-colors rounded-t-xl">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="size-2 rounded-full bg-[#D4A03C]" />
                          <CardTitle className="text-sm text-[#3D2B1F]">{t('expense.quickEntry')}</CardTitle>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Badge variant="secondary" className="text-[10px]">{quickRows.length} {t('common.entries')}</Badge>
                          {quickAddOpen ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                        </div>
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-4 space-y-4">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium text-muted-foreground">{t('common.all')} {t('challan.consignmentRef')}</Label>
                        <Select value={quickConsignmentId} onValueChange={setQuickConsignmentId}>
                          <SelectTrigger className="w-full h-9 border-amber-200/60"><SelectValue placeholder={t('challan.consignmentRef')} /></SelectTrigger>
                          <SelectContent>
                            {consignments.map((c) => (<SelectItem key={c.id} value={c.id}><span className="font-mono">{c.id}</span> — {c.supplierName}</SelectItem>))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="overflow-x-auto rounded-lg border border-amber-200/40">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513]">
                              <TableHead className="text-white text-xs">{t('expense.category')}</TableHead>
                              <TableHead className="text-white text-xs text-right">{t('common.amount')}</TableHead>
                              <TableHead className="text-white text-xs">{t('expense.paidTo')}</TableHead>
                              <TableHead className="text-white text-xs">{t('common.notes')}</TableHead>
                              <TableHead className="text-white text-xs w-10"></TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {quickRows.map((row) => (
                              <TableRow key={row.id}>
                                <TableCell>
                                  <Select value={row.expenseType} onValueChange={(v) => updateQuickRow(row.id, 'expenseType', v)}>
                                    <SelectTrigger className="h-8 text-xs border-amber-200/60"><SelectValue placeholder={t('expense.category')} /></SelectTrigger>
                                    <SelectContent>
                                      {expenseTypes.map((et) => (<SelectItem key={et.id} value={et.name}>{et.name} ({et.hindiName})</SelectItem>))}
                                    </SelectContent>
                                  </Select>
                                </TableCell>
                                <TableCell><Input type="number" value={row.amount || ''} onChange={(e) => updateQuickRow(row.id, 'amount', Number(e.target.value))} className="h-8 text-xs text-right font-mono tabular-nums border-amber-200/60" placeholder="₹0" /></TableCell>
                                <TableCell><Input value={row.paidTo} onChange={(e) => updateQuickRow(row.id, 'paidTo', e.target.value)} className="h-8 text-xs border-amber-200/60" placeholder={t('expense.paidTo')} /></TableCell>
                                <TableCell><Input value={row.notes} onChange={(e) => updateQuickRow(row.id, 'notes', e.target.value)} className="h-8 text-xs border-amber-200/60" placeholder={t('common.notes')} /></TableCell>
                                <TableCell><Button variant="ghost" size="icon" className="size-7 text-red-400 hover:bg-red-50" onClick={() => removeQuickRow(row.id)}><Trash2 className="size-3" /></Button></TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="flex items-center gap-3">
                        <Button variant="outline" size="sm" className="gap-1 border-amber-200/60 text-[#8B4513] hover:bg-amber-50" onClick={addQuickRow}>
                          <Plus className="size-3.5" /> {t('common.add')}
                        </Button>
                        <Button size="sm" className="gap-1.5 bg-gradient-to-r from-[#8B4513] to-[#C4652A] text-white border-0" onClick={handleQuickSave} disabled={!quickConsignmentId}>
                          <Save className="size-3.5" /> {t('common.save')} All
                        </Button>
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            </div>

            {/* ── Right Sidebar: Breakdown Charts (35%) ─────────────── */}
            <div className="w-full lg:w-[35%] space-y-5">
              {/* Category Breakdown */}
              <Card className="rounded-xl border border-amber-100/60 shadow-sm">
                <CardHeader className="pb-3 border-b border-amber-100/40">
                  <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-[#6B8E23]" />
                    <CardTitle className="text-sm text-[#3D2B1F]">{t('expense.categoryBreakdown')}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-3">
                  {categoryBreakdown.map((item) => (
                    <div key={item.category} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`size-2.5 rounded-full ${item.style.dot}`} />
                          <span className="text-xs font-medium text-foreground">{item.category}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold font-mono tabular-nums text-[#3D2B1F]">{formatINR(item.amount)}</span>
                          <span className="text-[10px] text-muted-foreground font-mono tabular-nums">({item.pct.toFixed(1)}%)</span>
                        </div>
                      </div>
                      <div className="h-2 rounded-full bg-muted/50 overflow-hidden">
                        <div className={`h-full rounded-full ${item.style.dot} transition-all duration-500`} style={{ width: `${item.pct}%` }} />
                      </div>
                    </div>
                  ))}
                  <Separator className="my-2" />
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-semibold text-[#3D2B1F]">{t('common.total')}</span>
                    <span className="text-sm font-bold font-mono tabular-nums text-[#C4652A]">{formatINR(summary.totalExpenses)}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Consignment Breakdown */}
              <Card className="rounded-xl border border-amber-100/60 shadow-sm">
                <CardHeader className="pb-3 border-b border-amber-100/40">
                  <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-[#CD853F]" />
                    <CardTitle className="text-sm text-[#3D2B1F]">{t('challan.consignmentRef')} {t('expense.title')}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-2.5">
                  {consignmentBreakdown.map((item, idx) => {
                    const maxAmount = consignmentBreakdown[0]?.amount || 1
                    const pct = (item.amount / maxAmount) * 100
                    return (
                      <div key={item.consignmentId} className="space-y-1">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-semibold text-[#3D2B1F]">{item.consignmentId}</span>
                            <span className="text-[10px] text-muted-foreground">{item.supplierName}</span>
                          </div>
                          <span className="text-xs font-bold font-mono tabular-nums text-[#8B4513]">{formatINR(item.amount)}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted/50 overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-[#CD853F] to-[#D4A03C] transition-all duration-500" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="rounded-xl border border-amber-100/60 shadow-sm">
                <CardHeader className="pb-3 border-b border-amber-100/40">
                  <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-[#C4652A]" />
                    <CardTitle className="text-sm text-[#3D2B1F]">{t('expense.expenseSummary')}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-3">
                  {recentActivity.map((item) => {
                    const style = getCategoryStyle(item.expenseType)
                    return (
                      <div key={item.id} className="flex items-center gap-3 group">
                        <div className={`size-2 rounded-full shrink-0 ${style.dot}`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-foreground truncate">{item.expenseType} ({getHindiName(item.expenseType)})</span>
                            <span className="text-xs font-bold font-mono tabular-nums text-[#3D2B1F] shrink-0 ml-2">{formatINR(item.amount)}</span>
                          </div>
                          <p className="text-[10px] text-muted-foreground truncate">{item.paidTo} &middot; {item.consignmentId}</p>
                        </div>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
