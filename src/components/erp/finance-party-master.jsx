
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
import { useTranslation } from '@/lib/i18n/use-translation'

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
  const t = useTranslation()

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
              {t('finance.partyMaster')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t('app.companyName')} — {t('finance.moduleTitle')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="w-fit gap-1.5 text-xs border-amber-200 text-amber-800 bg-amber-50/50 px-3 py-1.5">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            {summary.totalParties} {t('finance.totalParties')} &middot; {formatINR(summary.totalAmount)}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-amber-200/60 text-[#8B4513] hover:bg-amber-50 h-9"
            onClick={handleExport}
          >
            <Download className="size-3.5" /> {t('common.export')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-amber-200/60 text-[#8B4513] hover:bg-amber-50 h-9"
            onClick={handlePrint}
          >
            <Printer className="size-3.5" /> {t('common.print')}
          </Button>
          <Button
            className="gap-1.5 bg-gradient-to-r from-[#C4652A] to-[#D4A03C] text-white shadow-md shadow-[#C4652A]/20 hover:scale-[1.02] transition-transform border-0 h-9 px-4"
            onClick={openAddDialog}
          >
            <Plus className="size-4" /> {t('finance.addParty')}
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
            <span className="text-sm font-semibold text-[#3D2B1F]">{t('finance.searchFilter')}</span>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
            <div className="w-full sm:w-auto flex-1 space-y-1.5">
              <Label className="text-[11px] font-medium text-muted-foreground">{t('common.search')}</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder={t('finance.searchParty')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 pl-9 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                />
              </div>
            </div>
            <div className="w-full sm:w-[180px] space-y-1.5">
              <Label className="text-[11px] font-medium text-muted-foreground">{t('finance.vaddiType')}</Label>
              <Select value={filterVaddiType} onValueChange={setFilterVaddiType}>
                <SelectTrigger className="h-9 border-amber-200/60">
                  <SelectValue placeholder={t('common.all')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('common.all')}</SelectItem>
                  {vaddiTypeOptions.map((vt) => (
                    <SelectItem key={vt} value={vt}>{vt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full sm:w-[180px] space-y-1.5">
              <Label className="text-[11px] font-medium text-muted-foreground">{t('common.status')}</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-9 border-amber-200/60">
                  <SelectValue placeholder={t('common.all')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('common.all')}</SelectItem>
                  <SelectItem value="active">{t('common.active')}</SelectItem>
                  <SelectItem value="inactive">{t('common.inactive')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-9 gap-1 text-muted-foreground hover:bg-amber-50"
              onClick={clearFilters}
            >
              <X className="size-3.5" /> {t('common.clear')}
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
                <TableHead className="text-white font-semibold text-xs">{t('finance.partyName')}</TableHead>
                <TableHead className="text-white font-semibold text-xs text-right">{t('finance.totalAmountGiven')}</TableHead>
                <TableHead className="text-white font-semibold text-xs text-right">{t('finance.currentBalance')}</TableHead>
                <TableHead className="text-white font-semibold text-xs text-center">{t('finance.roiPct')}</TableHead>
                <TableHead className="text-white font-semibold text-xs text-right">{t('finance.pendingVaddi')}</TableHead>
                <TableHead className="text-white font-semibold text-xs hidden md:table-cell">{t('finance.lastWithdrawal')}</TableHead>
                <TableHead className="text-white font-semibold text-xs text-center">{t('common.status')}</TableHead>
                <TableHead className="text-white font-semibold text-xs text-center w-[90px]">{t('common.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredParties.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <Landmark className="size-8 text-muted-foreground/30" />
                      <p className="text-sm">{t('finance.noPartiesFound')}</p>
                      <p className="text-xs text-muted-foreground/60">{t('finance.changeFiltersOrAdd')}</p>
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
                          {party.active ? `● ${t('common.active')}` : `● ${t('common.inactive')}`}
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
              <p className="text-[11px] font-medium text-muted-foreground">{t('finance.totalParties')}</p>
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
              <p className="text-[11px] font-medium text-muted-foreground">{t('finance.totalAmount')}</p>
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
              <p className="text-[11px] font-medium text-muted-foreground">{t('finance.activeParties')}</p>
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
              <p className="text-[11px] font-medium text-muted-foreground">{t('finance.inactiveParties')}</p>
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
                ? t('finance.editParty')
                : t('finance.addNewParty')}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              {editingParty
                ? `${t('finance.editPartyDetails')} ${editingParty.id}`
                : t('finance.addNewParty')}
            </DialogDescription>
          </DialogHeader>

          <Separator className="bg-amber-100/60" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
            {/* Party Name */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <UserCircle className="size-3" /> {t('finance.partyName')} <span className="text-red-400">*</span>
              </Label>
              <Input
                value={form.name}
                onChange={(e) => updateForm('name', e.target.value)}
                className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                placeholder={t('finance.partyName')}
              />
            </div>

            {/* Mobile Number */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Phone className="size-3" /> {t('finance.mobileNumber')}
              </Label>
              <Input
                value={form.mobile}
                onChange={(e) => updateForm('mobile', e.target.value)}
                className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                placeholder={t('finance.mobileNumber')}
                maxLength={10}
              />
            </div>

            {/* Reference Person */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Users className="size-3" /> {t('finance.referencePerson')}
              </Label>
              <Input
                value={form.referencePerson}
                onChange={(e) => updateForm('referencePerson', e.target.value)}
                className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                placeholder={t('finance.referencePerson')}
              />
            </div>

            {/* Address */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <MapPin className="size-3" /> {t('finance.address')}
              </Label>
              <Input
                value={form.address}
                onChange={(e) => updateForm('address', e.target.value)}
                className="h-10 border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                placeholder={t('finance.address')}
              />
            </div>

            {/* Starting Date */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <CalendarDays className="size-3" /> {t('finance.startDate')}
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
                <Percent className="size-3" /> {t('finance.roiPct')} <span className="text-red-400">*</span>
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
                <CircleDollarSign className="size-3" /> {t('finance.vaddiType')}
              </Label>
              <Select value={form.vaddiType} onValueChange={(val) => updateForm('vaddiType', val)}>
                <SelectTrigger className="w-full h-10 border-amber-200/60">
                  <SelectValue placeholder={t('common.all')} />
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
                <Hash className="size-3" /> {t('finance.activeStatus')}
              </Label>
              <div className="flex items-center gap-3 h-10">
                <Switch
                  checked={form.active}
                  onCheckedChange={(val) => updateForm('active', val)}
                  className="data-[state=checked]:bg-emerald-600 data-[state=unchecked]:bg-red-400"
                />
                <span className={`text-sm font-medium ${form.active ? 'text-emerald-700' : 'text-red-600'}`}>
                  {form.active ? t('common.active') : t('common.inactive')}
                </span>
              </div>
            </div>

            {/* Remarks */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <FileText className="size-3" /> {t('common.remarks')}
              </Label>
              <Textarea
                value={form.remarks}
                onChange={(e) => updateForm('remarks', e.target.value)}
                className="min-h-[70px] resize-none border-amber-200/60 focus-visible:ring-[#C4652A]/30"
                placeholder={t('common.remarks')}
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
              <X className="size-4 mr-1" /> {t('common.cancel')}
            </Button>
            <Button
              className="gap-1.5 bg-gradient-to-r from-[#C4652A] to-[#D4A03C] text-white shadow-md shadow-[#C4652A]/20 hover:scale-[1.02] transition-transform border-0"
              onClick={handleSave}
              disabled={!form.name.trim() || !form.roiPct}
            >
              <Save className="size-4" />
              {editingParty ? t('common.edit') : t('common.save')}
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
              {t('finance.deleteParty')}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {t('finance.deletePartyConfirm')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-amber-200/60 text-[#8B4513] hover:bg-amber-50">
              {t('common.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 text-white hover:bg-red-700 border-0"
              onClick={handleDeleteConfirm}
            >
              <Trash2 className="size-4 mr-1" /> {t('common.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
