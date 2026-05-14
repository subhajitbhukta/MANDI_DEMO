
import React, { useState, useMemo, useCallback } from 'react'
import {
  Plus, Trash2, Save, Search, Edit3, X, IndianRupee,
  Users, UserCheck, UserX, Wallet, CircleDollarSign,
  Landmark, Phone, MapPin, UserCircle, CalendarDays,
  Percent, FileText, Printer, Download, AlertTriangle,
  TrendingUp, Filter, Hash,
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
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel,
} from '@/components/ui/alert-dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'

import { financeParties, financeAmountEntries, financeVaddiWithdrawals, financeAmountWithdrawals } from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'

// ── Helpers ────────────────────────────────────────────────────────────────

const formatINR = (n) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })

const todayStr = () => new Date().toISOString().split('T')[0]

let partyCounter = 6
const nextPartyId = () => `FP${String(++partyCounter).padStart(3, '0')}`

const vaddiTypeOptions = ['Monthly', 'Quarterly', 'Custom']

const vaddiTypeColors = {
  Monthly:   { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  Quarterly: { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200' },
  Custom:    { bg: 'bg-violet-50',  text: 'text-violet-700',  border: 'border-violet-200' },
}

const createEmptyForm = () => ({
  name: '',
  mobile: '',
  address: '',
  referencePerson: '',
  startDate: todayStr(),
  roiPct: '',
  vaddiType: 'Monthly',
  remarks: '',
  active: true,
})

// ── Main Component ─────────────────────────────────────────────────────────

export default function FinancePartyMaster() {
  const { currentUser } = useAppStore()

  // ── Party List State ──────────────────────────────────────────────────
  const [parties, setParties] = useState(() =>
    financeParties.map((p) => ({ ...p }))
  )

  // ── Filter State ──────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('')
  const [filterVaddiType, setFilterVaddiType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')

  // ── Dialog State ──────────────────────────────────────────────────────
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingParty, setEditingParty] = useState(null)
  const [form, setForm] = useState(createEmptyForm())

  // ── Delete Confirmation State ─────────────────────────────────────────
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingParty, setDeletingParty] = useState(null)

  // ── Derived Computations ──────────────────────────────────────────────

  // Total Amount Given per party
  const totalAmountGiven = useMemo(() => {
    const map = {}
    financeAmountEntries.forEach((e) => {
      map[e.partyId] = (map[e.partyId] || 0) + e.amountGiven
    })
    return map
  }, [])

  // Total Amount Withdrawn per party
  const totalAmountWithdrawn = useMemo(() => {
    const map = {}
    financeAmountWithdrawals.forEach((w) => {
      map[w.partyId] = (map[w.partyId] || 0) + w.withdrawalAmount
    })
    return map
  }, [])

  // Current Balance per party
  const currentBalance = useMemo(() => {
    const map = {}
    parties.forEach((p) => {
      map[p.id] = (totalAmountGiven[p.id] || 0) - (totalAmountWithdrawn[p.id] || 0)
    })
    return map
  }, [parties, totalAmountGiven, totalAmountWithdrawn])

  // Pending Vaddi per party (simple monthly accrual approximation)
  const pendingVaddi = useMemo(() => {
    const map = {}
    parties.forEach((p) => {
      const balance = currentBalance[p.id] || 0
      if (balance > 0 && p.roiPct) {
        // Simple: balance * roiPct / 100 as one month's vaddi
        map[p.id] = Math.round((balance * p.roiPct) / 100)
      } else {
        map[p.id] = 0
      }
    })
    return map
  }, [parties, currentBalance])

  // Last Withdrawal date per party
  const lastWithdrawalDate = useMemo(() => {
    const map = {}
    const allWithdrawals = [...financeVaddiWithdrawals, ...financeAmountWithdrawals]
    allWithdrawals.forEach((w) => {
      const date = w.withdrawalDate || w.entryDate
      if (!map[w.partyId] || date > map[w.partyId]) {
        map[w.partyId] = date
      }
    })
    return map
  }, [])

  // ── Filtered Parties ──────────────────────────────────────────────────
  const filteredParties = useMemo(() => {
    let result = [...parties]
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.mobile.includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q) ||
          p.referencePerson.toLowerCase().includes(q)
      )
    }
    if (filterVaddiType !== 'all') {
      result = result.filter((p) => p.vaddiType === filterVaddiType)
    }
    if (filterStatus !== 'all') {
      result = result.filter((p) =>
        filterStatus === 'active' ? p.active : !p.active
      )
    }
    return result
  }, [parties, searchQuery, filterVaddiType, filterStatus])

  // ── Summary Stats ─────────────────────────────────────────────────────
  const summary = useMemo(() => {
    const totalParties = parties.length
    const totalAmount = parties.reduce((s, p) => s + (totalAmountGiven[p.id] || 0), 0)
    const activeParties = parties.filter((p) => p.active).length
    const inactiveParties = parties.filter((p) => !p.active).length
    return { totalParties, totalAmount, activeParties, inactiveParties }
  }, [parties, totalAmountGiven])

  // ── Form Handlers ─────────────────────────────────────────────────────
  const updateForm = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }, [])

  const openAddDialog = useCallback(() => {
    setEditingParty(null)
    setForm(createEmptyForm())
    setDialogOpen(true)
  }, [])

  const openEditDialog = useCallback((party) => {
    setEditingParty(party)
    setForm({
      name: party.name,
      mobile: party.mobile,
      address: party.address,
      referencePerson: party.referencePerson,
      startDate: party.startDate,
      roiPct: String(party.roiPct),
      vaddiType: party.vaddiType,
      remarks: party.remarks,
      active: party.active,
    })
    setDialogOpen(true)
  }, [])

  const handleSave = useCallback(() => {
    if (!form.name.trim()) return

    if (editingParty) {
      // Update existing party
      setParties((prev) =>
        prev.map((p) =>
          p.id === editingParty.id
            ? {
                ...p,
                name: form.name.trim(),
                mobile: form.mobile,
                address: form.address,
                referencePerson: form.referencePerson,
                startDate: form.startDate,
                roiPct: Number(form.roiPct) || 0,
                vaddiType: form.vaddiType,
                remarks: form.remarks,
                active: form.active,
              }
            : p
        )
      )
    } else {
      // Add new party
      const newParty = {
        id: nextPartyId(),
        name: form.name.trim(),
        mobile: form.mobile,
        address: form.address,
        referencePerson: form.referencePerson,
        startDate: form.startDate,
        roiPct: Number(form.roiPct) || 0,
        vaddiType: form.vaddiType,
        remarks: form.remarks,
        active: form.active,
      }
      setParties((prev) => [...prev, newParty])
    }

    setDialogOpen(false)
    setEditingParty(null)
    setForm(createEmptyForm())
  }, [form, editingParty])

  const handleDeleteClick = useCallback((party) => {
    setDeletingParty(party)
    setDeleteDialogOpen(true)
  }, [])

  const handleDeleteConfirm = useCallback(() => {
    if (deletingParty) {
      setParties((prev) => prev.filter((p) => p.id !== deletingParty.id))
    }
    setDeleteDialogOpen(false)
    setDeletingParty(null)
  }, [deletingParty])

  const clearFilters = useCallback(() => {
    setSearchQuery('')
    setFilterVaddiType('all')
    setFilterStatus('all')
  }, [])

  const handleExport = useCallback(() => {
    const headers = ['ID', 'Party Name', 'Mobile', 'Total Amount Given', 'Current Balance', 'ROI %', 'Vaddi Type', 'Pending Vaddi', 'Status']
    const rows = filteredParties.map((p) => [
      p.id,
      p.name,
      p.mobile,
      totalAmountGiven[p.id] || 0,
      currentBalance[p.id] || 0,
      p.roiPct,
      p.vaddiType,
      pendingVaddi[p.id] || 0,
      p.active ? 'Active' : 'Inactive',
    ])
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'finance-party-master.csv'
    a.click()
    URL.revokeObjectURL(url)
  }, [filteredParties, totalAmountGiven, currentBalance, pendingVaddi])

  const handlePrint = useCallback(() => {
    window.print()
  }, [])

  // ────────────────────────────────────────────────────────────────────────
  // RENDER
  // ────────────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* ══════════════════════════════════════════════════════════════════════
          PAGE HEADER
          ══════════════════════════════════════════════════════════════════════ */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#C4652A] to-[#D4A03C] shadow-lg shadow-[#C4652A]/20">
            <Landmark className="size-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              वित्त पार्टी मास्टर <span className="text-[#8B4513]">/</span> Finance Party Master
            </h1>
            <p className="text-sm text-muted-foreground">
              मा० महालक्ष्मी &mdash; गोड़ी / वित्त पार्टी प्रबंधन
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="w-fit gap-1.5 text-xs border-amber-200 text-amber-800 bg-amber-50/50 px-3 py-1.5">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            {summary.totalParties} पार्टी / Parties &middot; {formatINR(summary.totalAmount)}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-amber-200/60 text-[#8B4513] hover:bg-amber-50 h-9"
            onClick={handleExport}
          >
            <Download className="size-3.5" /> निर्यात / Export
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-amber-200/60 text-[#8B4513] hover:bg-amber-50 h-9"
            onClick={handlePrint}
          >
            <Printer className="size-3.5" /> प्रिंट / Print
          </Button>
          <Button
            className="gap-1.5 bg-gradient-to-r from-[#C4652A] to-[#D4A03C] text-white shadow-md shadow-[#C4652A]/20 hover:scale-[1.02] transition-transform border-0 h-9 px-4"
            onClick={openAddDialog}
          >
            <Plus className="size-4" /> पार्टी जोड़ें / Add Party
          </Button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          SEARCH & FILTER BAR
          ══════════════════════════════════════════════════════════════════════ */}
      <Card className="rounded-xl border border-amber-100/50 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="size-4 text-[#8B4513]" />
            <span className="text-sm font-semibold text-[#3D2B1F]">खोजें और फ़िल्टर / Search & Filter</span>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
            <div className="w-full sm:w-auto flex-1 space-y-1.5">
              <Label className="text-[11px] font-medium text-muted-foreground">खोजें / Search</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="पार्टी नाम, मोबाइल, पता... / Search party..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 pl-9 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                />
              </div>
            </div>
            <div className="w-full sm:w-[180px] space-y-1.5">
              <Label className="text-[11px] font-medium text-muted-foreground">वड्डी प्रकार / Vaddi Type</Label>
              <Select value={filterVaddiType} onValueChange={setFilterVaddiType}>
                <SelectTrigger className="h-9 border-amber-200/60">
                  <SelectValue placeholder="सभी / All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">सभी / All</SelectItem>
                  {vaddiTypeOptions.map((vt) => (
                    <SelectItem key={vt} value={vt}>{vt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full sm:w-[180px] space-y-1.5">
              <Label className="text-[11px] font-medium text-muted-foreground">स्थिति / Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-9 border-amber-200/60">
                  <SelectValue placeholder="सभी / All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">सभी / All</SelectItem>
                  <SelectItem value="active">सक्रिय / Active</SelectItem>
                  <SelectItem value="inactive">निष्क्रिय / Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-9 gap-1 text-muted-foreground hover:bg-amber-50"
              onClick={clearFilters}
            >
              <X className="size-3.5" /> साफ़ / Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ══════════════════════════════════════════════════════════════════════
          FINANCE PARTY LIST TABLE
          ══════════════════════════════════════════════════════════════════════ */}
      <Card className="rounded-xl border border-amber-100/50 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gradient-to-r from-[#3D2B1F] to-[#8B4513] hover:bg-gradient-to-r hover:from-[#3D2B1F] hover:to-[#8B4513]">
                <TableHead className="text-white font-semibold text-xs">पार्टी नाम / Party Name</TableHead>
                <TableHead className="text-white font-semibold text-xs text-right">कुल राशि / Total Given</TableHead>
                <TableHead className="text-white font-semibold text-xs text-right">चालू बैलेंस / Balance</TableHead>
                <TableHead className="text-white font-semibold text-xs text-center">वड्डी % / ROI</TableHead>
                <TableHead className="text-white font-semibold text-xs text-right">बकाया वड्डी / Pending Vaddi</TableHead>
                <TableHead className="text-white font-semibold text-xs hidden md:table-cell">अंतिम निकासी / Last Withdrawal</TableHead>
                <TableHead className="text-white font-semibold text-xs text-center">स्थिति / Status</TableHead>
                <TableHead className="text-white font-semibold text-xs text-center w-[90px]">कार्य / Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredParties.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <Landmark className="size-8 text-muted-foreground/30" />
                      <p className="text-sm">कोई पार्टी नहीं मिली / No parties found</p>
                      <p className="text-xs text-muted-foreground/60">फ़िल्टर बदलें या नया पार्टी जोड़ें</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredParties.map((party, idx) => {
                  const given = totalAmountGiven[party.id] || 0
                  const balance = currentBalance[party.id] || 0
                  const vaddi = pendingVaddi[party.id] || 0
                  const lastWd = lastWithdrawalDate[party.id]
                  const vtStyle = vaddiTypeColors[party.vaddiType] || vaddiTypeColors.Custom

                  return (
                    <TableRow
                      key={party.id}
                      className={`group transition-colors ${
                        idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'
                      } hover:bg-amber-50/40`}
                    >
                      {/* Party Name + Mobile */}
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-[#3D2B1F]">{party.name}</span>
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                            <Phone className="size-3" />
                            {party.mobile || '—'}
                          </span>
                        </div>
                      </TableCell>

                      {/* Total Amount Given */}
                      <TableCell className="text-right">
                        <span className="text-sm font-bold font-mono tabular-nums text-[#3D2B1F]">
                          {formatINR(given)}
                        </span>
                      </TableCell>

                      {/* Current Balance */}
                      <TableCell className="text-right">
                        <span className={`text-sm font-bold font-mono tabular-nums ${
                          balance > 0 ? 'text-emerald-700' : balance < 0 ? 'text-red-600' : 'text-muted-foreground'
                        }`}>
                          {formatINR(balance)}
                        </span>
                      </TableCell>

                      {/* Vaddi % with Type Badge */}
                      <TableCell className="text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-sm font-bold font-mono tabular-nums text-[#C4652A]">
                            {party.roiPct}%
                          </span>
                          <Badge
                            variant="outline"
                            className={`text-[9px] font-medium px-1.5 py-0 ${vtStyle.bg} ${vtStyle.text} ${vtStyle.border}`}
                          >
                            {party.vaddiType}
                          </Badge>
                        </div>
                      </TableCell>

                      {/* Pending Vaddi */}
                      <TableCell className="text-right">
                        <span className={`text-sm font-semibold font-mono tabular-nums ${
                          vaddi > 0 ? 'text-amber-700' : 'text-muted-foreground'
                        }`}>
                          {formatINR(vaddi)}
                        </span>
                      </TableCell>

                      {/* Last Withdrawal */}
                      <TableCell className="hidden md:table-cell">
                        <span className="text-xs text-muted-foreground">
                          {lastWd
                            ? new Date(lastWd).toLocaleDateString('en-IN', {
                                day: '2-digit', month: 'short', year: '2-digit',
                              })
                            : '—'}
                        </span>
                      </TableCell>

                      {/* Status */}
                      <TableCell className="text-center">
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-semibold px-2.5 py-0.5 ${
                            party.active
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-red-50 text-red-600 border-red-200'
                          }`}
                        >
                          {party.active ? '● सक्रिय / Active' : '● निष्क्रिय / Inactive'}
                        </Badge>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-[#8B4513] hover:bg-amber-50"
                            onClick={() => openEditDialog(party)}
                            title="Edit"
                          >
                            <Edit3 className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-red-500 hover:bg-red-50"
                            onClick={() => handleDeleteClick(party)}
                            title="Delete"
                          >
                            <Trash2 className="size-3.5" />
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
      </Card>

      {/* ══════════════════════════════════════════════════════════════════════
          SUMMARY CARDS
          ══════════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Total Parties */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm bg-gradient-to-br from-amber-50/60 to-orange-50/40 hover:shadow-md transition-shadow">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-amber-200/60">
              <Users className="size-5 text-amber-700" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">कुल पार्टी / Total Parties</p>
              <p className="text-xl font-bold font-mono tabular-nums text-amber-800">{summary.totalParties}</p>
            </div>
          </CardContent>
        </Card>

        {/* Total Amount */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm bg-gradient-to-br from-emerald-50/40 to-green-50/30 hover:shadow-md transition-shadow">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200/60">
              <IndianRupee className="size-5 text-emerald-700" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">कुल राशि / Total Amount</p>
              <p className="text-xl font-bold font-mono tabular-nums text-emerald-800">{formatINR(summary.totalAmount)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Active Parties */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm bg-gradient-to-br from-green-50/40 to-emerald-50/30 hover:shadow-md transition-shadow">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-100 to-green-200/60">
              <UserCheck className="size-5 text-green-700" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">सक्रिय / Active Parties</p>
              <p className="text-xl font-bold font-mono tabular-nums text-green-800">{summary.activeParties}</p>
            </div>
          </CardContent>
        </Card>

        {/* Inactive Parties */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm bg-gradient-to-br from-red-50/40 to-rose-50/30 hover:shadow-md transition-shadow">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-100 to-red-200/60">
              <UserX className="size-5 text-red-700" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">निष्क्रिय / Inactive Parties</p>
              <p className="text-xl font-bold font-mono tabular-nums text-red-800">{summary.inactiveParties}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          ADD / EDIT PARTY DIALOG
          ══════════════════════════════════════════════════════════════════════ */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#3D2B1F]">
              <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#C4652A] to-[#D4A03C]">
                <Landmark className="size-4 text-white" />
              </div>
              {editingParty
                ? 'पार्टी संपादित करें / Edit Party'
                : 'नया पार्टी जोड़ें / Add New Party'}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              {editingParty
                ? `पार्टी ${editingParty.id} का विवरण संपादित करें`
                : 'नया वित्त पार्टी विवरण भरें'}
            </DialogDescription>
          </DialogHeader>

          <Separator className="bg-amber-100/60" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
            {/* Party Name */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <UserCircle className="size-3" /> पार्टी का नाम / Party Name <span className="text-red-400">*</span>
              </Label>
              <Input
                value={form.name}
                onChange={(e) => updateForm('name', e.target.value)}
                className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                placeholder="पार्टी का नाम दर्ज करें"
              />
            </div>

            {/* Mobile Number */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Phone className="size-3" /> मोबाइल नंबर / Mobile Number
              </Label>
              <Input
                value={form.mobile}
                onChange={(e) => updateForm('mobile', e.target.value)}
                className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                placeholder="मोबाइल नंबर दर्ज करें"
                maxLength={10}
              />
            </div>

            {/* Reference Person */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Users className="size-3" /> संदर्भ व्यक्ति / Reference Person
              </Label>
              <Input
                value={form.referencePerson}
                onChange={(e) => updateForm('referencePerson', e.target.value)}
                className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                placeholder="संदर्भ व्यक्ति का नाम"
              />
            </div>

            {/* Address */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <MapPin className="size-3" /> पता / Address
              </Label>
              <Input
                value={form.address}
                onChange={(e) => updateForm('address', e.target.value)}
                className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                placeholder="पार्टी का पता दर्ज करें"
              />
            </div>

            {/* Starting Date */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <CalendarDays className="size-3" /> प्रारंभ तिथि / Starting Date
              </Label>
              <Input
                type="date"
                value={form.startDate}
                onChange={(e) => updateForm('startDate', e.target.value)}
                className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
              />
            </div>

            {/* Agreed ROI / Vaddi % */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Percent className="size-3" /> सहमत ROI / वड्डी % <span className="text-red-400">*</span>
              </Label>
              <div className="relative">
                <Input
                  type="number"
                  step="0.25"
                  min="0"
                  value={form.roiPct || ''}
                  onChange={(e) => updateForm('roiPct', e.target.value)}
                  className="h-10 pr-8 border-amber-200/60 focus-visible:ring-[#C4652A]/30 font-mono tabular-nums"
                  placeholder="0.00"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#C4652A]">%</span>
              </div>
            </div>

            {/* Vaddi Type */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <CircleDollarSign className="size-3" /> वड्डी प्रकार / Vaddi Type
              </Label>
              <Select value={form.vaddiType} onValueChange={(val) => updateForm('vaddiType', val)}>
                <SelectTrigger className="w-full h-10 border-amber-200/60">
                  <SelectValue placeholder="चुनें / Select" />
                </SelectTrigger>
                <SelectContent>
                  {vaddiTypeOptions.map((vt) => (
                    <SelectItem key={vt} value={vt}>{vt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Active Status Switch */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Hash className="size-3" /> सक्रिय स्थिति / Active Status
              </Label>
              <div className="flex items-center gap-3 h-10">
                <Switch
                  checked={form.active}
                  onCheckedChange={(val) => updateForm('active', val)}
                  className="data-[state=checked]:bg-emerald-600 data-[state=unchecked]:bg-red-400"
                />
                <span className={`text-sm font-medium ${form.active ? 'text-emerald-700' : 'text-red-600'}`}>
                  {form.active ? 'सक्रिय / Active' : 'निष्क्रिय / Inactive'}
                </span>
              </div>
            </div>

            {/* Remarks */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <FileText className="size-3" /> टिप्पणी / Remarks
              </Label>
              <Textarea
                value={form.remarks}
                onChange={(e) => updateForm('remarks', e.target.value)}
                className="min-h-[70px] resize-none border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                placeholder="अतिरिक्त टिप्पणी..."
                rows={2}
              />
            </div>
          </div>

          <Separator className="bg-amber-100/60" />

          <DialogFooter className="gap-2 pt-2">
            <Button
              variant="outline"
              className="border-amber-200/60 text-[#8B4513] hover:bg-amber-50"
              onClick={() => setDialogOpen(false)}
            >
              <X className="size-4 mr-1" /> रद्द करें / Cancel
            </Button>
            <Button
              className="gap-1.5 bg-gradient-to-r from-[#C4652A] to-[#D4A03C] text-white shadow-md shadow-[#C4652A]/20 hover:scale-[1.02] transition-transform border-0"
              onClick={handleSave}
              disabled={!form.name.trim() || !form.roiPct}
            >
              <Save className="size-4" />
              {editingParty ? 'अपडेट करें / Update' : 'सेव करें / Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ══════════════════════════════════════════════════════════════════════
          DELETE CONFIRMATION DIALOG
          ══════════════════════════════════════════════════════════════════════ */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="size-5" />
              पार्टी हटाएं / Delete Party
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              क्या आप <strong className="text-foreground">{deletingParty?.name}</strong> ({deletingParty?.id}) को हटाना चाहते हैं? यह क्रिया पूर्ववत नहीं की जा सकती।
              <br />
              Are you sure you want to delete <strong className="text-foreground">{deletingParty?.name}</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-amber-200/60 text-[#8B4513] hover:bg-amber-50">
              रद्द करें / Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 text-white hover:bg-red-700 border-0"
              onClick={handleDeleteConfirm}
            >
              <Trash2 className="size-4 mr-1" /> हटाएं / Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
