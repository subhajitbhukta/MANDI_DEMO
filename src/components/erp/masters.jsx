
import React, { useState, useCallback } from 'react'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Users,
  UserCheck,
  Tag,
  Receipt,
  Truck,
  Warehouse,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  X,
} from 'lucide-react'

import { suppliers as initialSuppliers, buyers as initialBuyers, grades as initialGrades, expenseTypes as initialExpenseTypes, vehicles as initialVehicles, godowns as initialGodowns } from '@/lib/erp-data'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useTranslation } from '@/lib/i18n/use-translation'
import { useAppStore } from '@/lib/erp-store'

// ─── Helpers (outside component for stable references) ────────────────────────

function formatIndianCurrency(num, locale = 'en-IN') {
  const localeMap = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN' }
  const loc = localeMap[locale] || 'en-IN'
  const str = num.toLocaleString(loc, { maximumFractionDigits: 0 })
  return `₹${str}`
}

function generateId(prefix, list) {
  const nums = list.map((item) => {
    const m = item.id.match(/\d+/)
    return m ? parseInt(m[0], 10) : 0
  })
  const max = nums.length > 0 ? Math.max(...nums) : 0
  const next = String(max + 1).padStart(3, '0')
  return `${prefix}${next}`
}

function sortAndFilter(list, search, searchFields, sortCol, sortDir) {
  let result = list
  if (search.trim()) {
    const q = search.toLowerCase()
    result = result.filter((item) =>
      searchFields.some((f) => String(item[f] ?? '').toLowerCase().includes(q))
    )
  }
  if (sortCol && sortDir) {
    result = [...result].sort((a, b) => {
      const va = a[sortCol]
      const vb = b[sortCol]
      if (va == null || vb == null) return 0
      let cmp = 0
      if (typeof va === 'number' && typeof vb === 'number') cmp = va - vb
      else cmp = String(va).localeCompare(String(vb))
      return sortDir === 'asc' ? cmp : -cmp
    })
  }
  return result
}

// ─── Dropdown Options ─────────────────────────────────────────────────────────

const placeOptions = ['Nasik', 'Ahmednagar', 'Pune', 'Satara', 'Other']
const gradeOptions = ['A', 'P', 'I', 'M', 'LA']
const categoryOptions = ['Handling', 'Logistics', 'Wages', 'Loss', 'Packaging', 'General', 'Other']
const godownStatusOptions = ['Active', 'Inactive']

// ─── Sort Icon Component ──────────────────────────────────────────────────────

function SortIcon({ direction }) {
  if (!direction) return <ArrowUpDown className="size-3.5 ml-1 opacity-40" />
  if (direction === 'asc') return <ArrowUp className="size-3.5 ml-1 text-primary" />
  return <ArrowDown className="size-3.5 ml-1 text-primary" />
}

// ─── Sortable Table Header Component ──────────────────────────────────────────

function SortableHeader({
  col,
  sortCol,
  sortDir,
  onSort,
  children,
  className,
}) {
  return (
    <TableHead
      className={`cursor-pointer select-none whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-earth hover:text-primary transition-colors ${className ?? ''}`}
      onClick={() => onSort(col)}
    >
      <span className="inline-flex items-center">
        {children}
        <SortIcon direction={sortCol === col ? sortDir : null} />
      </span>
    </TableHead>
  )
}

// ─── Delete Confirmation Dialog ───────────────────────────────────────────────

function DeleteConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  itemName,
  t,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="size-5" />
            {t('masters.delete.confirmTitle')}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground py-3">
          {t('masters.delete.confirmMessage')} <strong className="text-foreground">{itemName}</strong>? {t('masters.delete.cannotUndo')}
        </p>
        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              onConfirm()
              onOpenChange(false)
            }}
          >
            {t('common.delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Alternating row class helper ─────────────────────────────────────────────

function rowCls(i) {
  return `transition-colors hover:bg-earth-light/40 ${i % 2 === 0 ? 'bg-background' : 'bg-muted/30'}`
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export default function Masters({ masterType = 'supplier' }) {
  const t = useTranslation()
  const language = useAppStore((s) => s.language)

  // ─── List State ────────────────────────────────────────────────────────────
  const [supplierList, setSupplierList] = useState(initialSuppliers)
  const [buyerList, setBuyerList] = useState(initialBuyers)
  const [gradeList, setGradeList] = useState(initialGrades)
  const [expenseList, setExpenseList] = useState(initialExpenseTypes)
  const [vehicleList, setVehicleList] = useState(initialVehicles)
  const [godownList, setGodownList] = useState(initialGodowns)

  // ─── Search State ──────────────────────────────────────────────────────────
  const [supplierSearch, setSupplierSearch] = useState('')
  const [buyerSearch, setBuyerSearch] = useState('')
  const [gradeSearch, setGradeSearch] = useState('')
  const [expenseSearch, setExpenseSearch] = useState('')
  const [vehicleSearch, setVehicleSearch] = useState('')
  const [godownSearch, setGodownSearch] = useState('')

  // ─── Dialog State ──────────────────────────────────────────────────────────
  const [supplierDialogOpen, setSupplierDialogOpen] = useState(false)
  const [buyerDialogOpen, setBuyerDialogOpen] = useState(false)
  const [gradeDialogOpen, setGradeDialogOpen] = useState(false)
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false)
  const [vehicleDialogOpen, setVehicleDialogOpen] = useState(false)
  const [godownDialogOpen, setGodownDialogOpen] = useState(false)

  // ─── Edit State ────────────────────────────────────────────────────────────
  const [editingSupplier, setEditingSupplier] = useState(null)
  const [editingBuyer, setEditingBuyer] = useState(null)
  const [editingGrade, setEditingGrade] = useState(null)
  const [editingExpense, setEditingExpense] = useState(null)
  const [editingVehicle, setEditingVehicle] = useState(null)
  const [editingGodown, setEditingGodown] = useState(null)

  // ─── Delete State ──────────────────────────────────────────────────────────
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  // ─── Sort State ────────────────────────────────────────────────────────────
  const [sortCol, setSortCol] = useState(null)
  const [sortDir, setSortDir] = useState(null)

  // ─── Form State ────────────────────────────────────────────────────────────
  const [sName, setSName] = useState('')
  const [sPlace, setSPlace] = useState('')
  const [sMobile, setSMobile] = useState('')
  const [sAltMobile, setSAltMobile] = useState('')
  const [sAddress, setSAddress] = useState('')
  const [sCommissionPct, setSCommissionPct] = useState(5)
  const [sPreferredGrade, setSPreferredGrade] = useState('')
  const [sRemarks, setSRemarks] = useState('')
  const [sActive, setSActive] = useState(true)

  const [bName, setBName] = useState('')
  const [bShopName, setBShopName] = useState('')
  const [bMobile, setBMobile] = useState('')
  const [bAddress, setBAddress] = useState('')
  const [bMarketArea, setBMarketArea] = useState('')
  const [bCreditLimit, setBCreditLimit] = useState(0)
  const [bRemarks, setBRemarks] = useState('')

  const [gName, setGName] = useState('')
  const [gDescription, setGDescription] = useState('')
  const [gActive, setGActive] = useState(true)

  const [eName, setEName] = useState('')
  const [eCategory, setECategory] = useState('')
  const [eDefaultAmount, setEDefaultAmount] = useState(0)

  const [vNumber, setVNumber] = useState('')
  const [vDriverName, setVDriverName] = useState('')
  const [vDriverMobile, setVDriverMobile] = useState('')
  const [vTransportName, setVTransportName] = useState('')

  const [gdName, setGdName] = useState('')
  const [gdLocation, setGdLocation] = useState('')
  const [gdCapacity, setGdCapacity] = useState(0)
  const [gdStatus, setGdStatus] = useState('Active')

  // ─── Locale-aware number formatting ────────────────────────────────────────
  const localeNum = useCallback((num) => {
    const localeMap = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN' }
    return num.toLocaleString(localeMap[language] || 'en-IN')
  }, [language])

  // ─── Sort handler ──────────────────────────────────────────────────────────
  const handleSort = useCallback((col) => {
    setSortCol((prevCol) => {
      if (prevCol === col) {
        setSortDir((prevDir) => {
          if (prevDir === 'asc') return 'desc'
          return null
        })
        if (sortDir === 'desc') return null
        return col
      }
      setSortDir('asc')
      return col
    })
  }, [sortDir])

  // ─── Filtered / Sorted Lists ──────────────────────────────────────────────
  const filteredSuppliers = sortAndFilter(supplierList, supplierSearch, ['id', 'name', 'place', 'mobile'], sortCol, sortDir)
  const filteredBuyers = sortAndFilter(buyerList, buyerSearch, ['id', 'name', 'shopName', 'mobile', 'marketArea'], sortCol, sortDir)
  const filteredGrades = sortAndFilter(gradeList, gradeSearch, ['id', 'name', 'description'], sortCol, sortDir)
  const filteredExpenses = sortAndFilter(expenseList, expenseSearch, ['id', 'name', 'category'], sortCol, sortDir)
  const filteredVehicles = sortAndFilter(vehicleList, vehicleSearch, ['id', 'number', 'driverName', 'transportName'], sortCol, sortDir)
  const filteredGodowns = sortAndFilter(godownList, godownSearch, ['id', 'name', 'location', 'status'], sortCol, sortDir)

  // ─── Delete handler ────────────────────────────────────────────────────────
  const handleDeleteConfirm = useCallback(() => {
    if (!deleteTarget) return
    const { type, id } = deleteTarget
    switch (type) {
      case 'supplier': setSupplierList((l) => l.filter((s) => s.id !== id)); break
      case 'buyer': setBuyerList((l) => l.filter((b) => b.id !== id)); break
      case 'grade': setGradeList((l) => l.filter((g) => g.id !== id)); break
      case 'expense': setExpenseList((l) => l.filter((e) => e.id !== id)); break
      case 'vehicle': setVehicleList((l) => l.filter((v) => v.id !== id)); break
      case 'godown': setGodownList((l) => l.filter((g) => g.id !== id)); break
    }
    setDeleteTarget(null)
  }, [deleteTarget])

  // ─── Supplier handlers ─────────────────────────────────────────────────────
  const openSupplierDialog = useCallback((supplier) => {
    if (supplier) {
      setEditingSupplier(supplier)
      setSName(supplier.name); setSPlace(supplier.place); setSMobile(supplier.mobile)
      setSAltMobile(supplier.altMobile); setSAddress(supplier.address)
      setSCommissionPct(supplier.commissionPct); setSPreferredGrade(supplier.preferredGrade)
      setSRemarks(supplier.remarks); setSActive(supplier.active)
    } else {
      setEditingSupplier(null)
      setSName(''); setSPlace(''); setSMobile(''); setSAltMobile(''); setSAddress('')
      setSCommissionPct(5); setSPreferredGrade(''); setSRemarks(''); setSActive(true)
    }
    setSupplierDialogOpen(true)
  }, [])

  const saveSupplier = useCallback(() => {
    if (!sName.trim() || !sPlace.trim() || !sMobile.trim()) return
    if (editingSupplier) {
      setSupplierList((l) =>
        l.map((s) =>
          s.id === editingSupplier.id
            ? { ...s, name: sName, place: sPlace, mobile: sMobile, altMobile: sAltMobile, address: sAddress, commissionPct: sCommissionPct, preferredGrade: sPreferredGrade, remarks: sRemarks, active: sActive }
            : s
        )
      )
    } else {
      const newSup = {
        id: generateId('SUP', supplierList), name: sName, place: sPlace, mobile: sMobile,
        altMobile: sAltMobile, address: sAddress, commissionPct: sCommissionPct,
        preferredGrade: sPreferredGrade, remarks: sRemarks, active: sActive,
      }
      setSupplierList((l) => [...l, newSup])
    }
    setSupplierDialogOpen(false)
  }, [editingSupplier, sName, sPlace, sMobile, sAltMobile, sAddress, sCommissionPct, sPreferredGrade, sRemarks, sActive, supplierList])

  // ─── Buyer handlers ────────────────────────────────────────────────────────
  const openBuyerDialog = useCallback((buyer) => {
    if (buyer) {
      setEditingBuyer(buyer)
      setBName(buyer.name); setBShopName(buyer.shopName); setBMobile(buyer.mobile)
      setBAddress(buyer.address); setBMarketArea(buyer.marketArea)
      setBCreditLimit(buyer.creditLimit); setBRemarks(buyer.remarks)
    } else {
      setEditingBuyer(null)
      setBName(''); setBShopName(''); setBMobile(''); setBAddress('')
      setBMarketArea(''); setBCreditLimit(0); setBRemarks('')
    }
    setBuyerDialogOpen(true)
  }, [])

  const saveBuyer = useCallback(() => {
    if (!bName.trim() || !bMobile.trim()) return
    if (editingBuyer) {
      setBuyerList((l) =>
        l.map((b) =>
          b.id === editingBuyer.id
            ? { ...b, name: bName, shopName: bShopName, mobile: bMobile, address: bAddress, marketArea: bMarketArea, creditLimit: bCreditLimit, remarks: bRemarks }
            : b
        )
      )
    } else {
      const newBuy = {
        id: generateId('BUY', buyerList), name: bName, shopName: bShopName, mobile: bMobile,
        address: bAddress, marketArea: bMarketArea, creditLimit: bCreditLimit, remarks: bRemarks,
      }
      setBuyerList((l) => [...l, newBuy])
    }
    setBuyerDialogOpen(false)
  }, [editingBuyer, bName, bShopName, bMobile, bAddress, bMarketArea, bCreditLimit, bRemarks, buyerList])

  // ─── Grade handlers ────────────────────────────────────────────────────────
  const openGradeDialog = useCallback((grade) => {
    if (grade) {
      setEditingGrade(grade); setGName(grade.name); setGDescription(grade.description); setGActive(grade.active)
    } else {
      setEditingGrade(null); setGName(''); setGDescription(''); setGActive(true)
    }
    setGradeDialogOpen(true)
  }, [])

  const saveGrade = useCallback(() => {
    if (!gName.trim()) return
    if (editingGrade) {
      setGradeList((l) => l.map((g) => g.id === editingGrade.id ? { ...g, name: gName, description: gDescription, active: gActive } : g))
    } else {
      const newGrd = { id: generateId('G', gradeList), name: gName, description: gDescription, active: gActive }
      setGradeList((l) => [...l, newGrd])
    }
    setGradeDialogOpen(false)
  }, [editingGrade, gName, gDescription, gActive, gradeList])

  // ─── Expense handlers ──────────────────────────────────────────────────────
  const openExpenseDialog = useCallback((expense) => {
    if (expense) {
      setEditingExpense(expense); setEName(expense.name); setECategory(expense.category); setEDefaultAmount(expense.defaultAmount)
    } else {
      setEditingExpense(null); setEName(''); setECategory(''); setEDefaultAmount(0)
    }
    setExpenseDialogOpen(true)
  }, [])

  const saveExpense = useCallback(() => {
    if (!eName.trim()) return
    if (editingExpense) {
      setExpenseList((l) => l.map((e) => e.id === editingExpense.id ? { ...e, name: eName, category: eCategory, defaultAmount: eDefaultAmount } : e))
    } else {
      const newExp = { id: generateId('EXP', expenseList), name: eName, category: eCategory, defaultAmount: eDefaultAmount }
      setExpenseList((l) => [...l, newExp])
    }
    setExpenseDialogOpen(false)
  }, [editingExpense, eName, eCategory, eDefaultAmount, expenseList])

  // ─── Vehicle handlers ──────────────────────────────────────────────────────
  const openVehicleDialog = useCallback((vehicle) => {
    if (vehicle) {
      setEditingVehicle(vehicle); setVNumber(vehicle.number); setVDriverName(vehicle.driverName)
      setVDriverMobile(vehicle.driverMobile); setVTransportName(vehicle.transportName)
    } else {
      setEditingVehicle(null); setVNumber(''); setVDriverName(''); setVDriverMobile(''); setVTransportName('')
    }
    setVehicleDialogOpen(true)
  }, [])

  const saveVehicle = useCallback(() => {
    if (!vNumber.trim()) return
    if (editingVehicle) {
      setVehicleList((l) => l.map((v) => v.id === editingVehicle.id ? { ...v, number: vNumber, driverName: vDriverName, driverMobile: vDriverMobile, transportName: vTransportName } : v))
    } else {
      const newVh = { id: generateId('VH', vehicleList), number: vNumber, driverName: vDriverName, driverMobile: vDriverMobile, transportName: vTransportName }
      setVehicleList((l) => [...l, newVh])
    }
    setVehicleDialogOpen(false)
  }, [editingVehicle, vNumber, vDriverName, vDriverMobile, vTransportName, vehicleList])

  // ─── Godown handlers ───────────────────────────────────────────────────────
  const openGodownDialog = useCallback((godown) => {
    if (godown) {
      setEditingGodown(godown); setGdName(godown.name); setGdLocation(godown.location)
      setGdCapacity(godown.capacity); setGdStatus(godown.status)
    } else {
      setEditingGodown(null); setGdName(''); setGdLocation(''); setGdCapacity(0); setGdStatus('Active')
    }
    setGodownDialogOpen(true)
  }, [])

  const saveGodown = useCallback(() => {
    if (!gdName.trim() || !gdLocation.trim()) return
    if (editingGodown) {
      setGodownList((l) => l.map((g) => g.id === editingGodown.id ? { ...g, name: gdName, location: gdLocation, capacity: gdCapacity, status: gdStatus } : g))
    } else {
      const newGd = { id: generateId('GD', godownList), name: gdName, location: gdLocation, capacity: gdCapacity, currentStock: 0, status: gdStatus }
      setGodownList((l) => [...l, newGd])
    }
    setGodownDialogOpen(false)
  }, [editingGodown, gdName, gdLocation, gdCapacity, gdStatus, godownList])

  // ─── Tab counts ────────────────────────────────────────────────────────────
  const tabCounts = {
    supplier: supplierList.length,
    buyer: buyerList.length,
    grade: gradeList.length,
    expense: expenseList.length,
    vehicle: vehicleList.length,
    godown: godownList.length,
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════

  return (
    <div className="space-y-4">
      {/* ── Page Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">{t('masters.title')}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{t('masters.subtitle')}</p>
        </div>
      </div>

      {/* ── Tabs ── */}
      <Tabs defaultValue={masterType} className="space-y-4">
        <TabsList className="flex h-auto flex-wrap gap-1 bg-muted/50 p-1.5 rounded-lg">
          <TabsTrigger value="supplier" className="gap-1.5 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Users className="size-3.5" />
            <span className="hidden sm:inline">{t('masters.tabs.suppliers')}</span><span className="sm:hidden">{t('masters.tabs.suppliersShort')}</span>
            <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] px-1.5 text-[10px] data-[state=active]:bg-primary-foreground/20 data-[state=active]:text-primary-foreground">
              {tabCounts.supplier}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="buyer" className="gap-1.5 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <UserCheck className="size-3.5" />
            <span className="hidden sm:inline">{t('masters.tabs.buyers')}</span><span className="sm:hidden">{t('masters.tabs.buyersShort')}</span>
            <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] px-1.5 text-[10px] data-[state=active]:bg-primary-foreground/20 data-[state=active]:text-primary-foreground">
              {tabCounts.buyer}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="grade" className="gap-1.5 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Tag className="size-3.5" />
            <span className="hidden sm:inline">{t('masters.tabs.grades')}</span><span className="sm:hidden">{t('masters.tabs.gradesShort')}</span>
            <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] px-1.5 text-[10px] data-[state=active]:bg-primary-foreground/20 data-[state=active]:text-primary-foreground">
              {tabCounts.grade}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="expense" className="gap-1.5 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Receipt className="size-3.5" />
            <span className="hidden sm:inline">{t('masters.tabs.expenses')}</span><span className="sm:hidden">{t('masters.tabs.expensesShort')}</span>
            <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] px-1.5 text-[10px] data-[state=active]:bg-primary-foreground/20 data-[state=active]:text-primary-foreground">
              {tabCounts.expense}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="vehicle" className="gap-1.5 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Truck className="size-3.5" />
            <span className="hidden sm:inline">{t('masters.tabs.vehicles')}</span><span className="sm:hidden">{t('masters.tabs.vehiclesShort')}</span>
            <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] px-1.5 text-[10px] data-[state=active]:bg-primary-foreground/20 data-[state=active]:text-primary-foreground">
              {tabCounts.vehicle}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="godown" className="gap-1.5 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Warehouse className="size-3.5" />
            <span className="hidden sm:inline">{t('masters.tabs.godowns')}</span><span className="sm:hidden">{t('masters.tabs.godownsShort')}</span>
            <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] px-1.5 text-[10px] data-[state=active]:bg-primary-foreground/20 data-[state=active]:text-primary-foreground">
              {tabCounts.godown}
            </Badge>
          </TabsTrigger>
        </TabsList>

        {/* ═══════════════════════════════════════════════════════════════════
            SUPPLIER TAB
        ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="supplier">
          <Card className="border-earth/20 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Users className="size-5 text-earth" />
                  {t('masters.supplier.title')}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input placeholder={t('masters.supplier.searchPlaceholder')} className="pl-8 h-9 w-48 sm:w-64 text-sm" value={supplierSearch} onChange={(e) => setSupplierSearch(e.target.value)} />
                    {supplierSearch && (
                      <Button variant="ghost" size="icon" className="absolute right-0.5 top-1/2 -translate-y-1/2 size-7" onClick={() => setSupplierSearch('')}>
                        <X className="size-3.5" />
                      </Button>
                    )}
                  </div>
                  <Button size="sm" className="gap-1.5" onClick={() => openSupplierDialog()}>
                    <Plus className="size-4" />
                    {t('masters.supplier.add')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              <div className="overflow-x-auto scrollbar-thin">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b-2 border-earth/20 hover:bg-transparent">
                      <SortableHeader col="id" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>ID</SortableHeader>
                      <SortableHeader col="name" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.supplier.colName')}</SortableHeader>
                      <SortableHeader col="place" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.supplier.colPlace')}</SortableHeader>
                      <SortableHeader col="mobile" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.supplier.colMobile')}</SortableHeader>
                      <SortableHeader col="commissionPct" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.supplier.colCommPct')}</SortableHeader>
                      <SortableHeader col="preferredGrade" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.supplier.colGrade')}</SortableHeader>
                      <SortableHeader col="active" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('common.status')}</SortableHeader>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-earth text-right">{t('common.actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSuppliers.length === 0 ? (
                      <TableRow><TableCell colSpan={8} className="text-center py-10 text-muted-foreground">{t('masters.supplier.noData')}</TableCell></TableRow>
                    ) : (
                      filteredSuppliers.map((s, i) => (
                        <TableRow key={s.id} className={rowCls(i)}>
                          <TableCell className="font-mono text-xs text-muted-foreground">{s.id}</TableCell>
                          <TableCell className="font-medium text-sm">{s.name}</TableCell>
                          <TableCell className="text-sm">{s.place}</TableCell>
                          <TableCell className="font-mono text-sm">{s.mobile}</TableCell>
                          <TableCell className="text-sm font-semibold text-saffron">{s.commissionPct}%</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs border-earth/30">{s.preferredGrade || '—'}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={`text-xs ${s.active ? 'bg-harvest/15 text-harvest border-harvest/30 hover:bg-harvest/20' : 'bg-muted text-muted-foreground'}`} variant="outline">
                              {s.active ? t('common.active') : t('common.inactive')}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Tooltip><TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8" onClick={() => openSupplierDialog(s)}>
                                  <Edit className="size-3.5 text-earth" />
                                </Button>
                              </TooltipTrigger><TooltipContent>{t('masters.supplier.edit')}</TooltipContent></Tooltip>
                              <Tooltip><TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8 hover:bg-destructive/10" onClick={() => { setDeleteTarget({ type: 'supplier', id: s.id, name: s.name }); setDeleteDialogOpen(true) }}>
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
                              </TooltipTrigger><TooltipContent>{t('masters.supplier.delete')}</TooltipContent></Tooltip>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="px-6 pt-2 text-xs text-muted-foreground">
                {t('masters.showingPrefix')} {filteredSuppliers.length} {t('masters.showingOf')} {supplierList.length} {t('masters.supplier.typePlural').toLowerCase()}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════════════════
            BUYER TAB
        ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="buyer">
          <Card className="border-earth/20 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <UserCheck className="size-5 text-earth" />
                  {t('masters.buyer.title')}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input placeholder={t('masters.buyer.searchPlaceholder')} className="pl-8 h-9 w-48 sm:w-64 text-sm" value={buyerSearch} onChange={(e) => setBuyerSearch(e.target.value)} />
                    {buyerSearch && (
                      <Button variant="ghost" size="icon" className="absolute right-0.5 top-1/2 -translate-y-1/2 size-7" onClick={() => setBuyerSearch('')}>
                        <X className="size-3.5" />
                      </Button>
                    )}
                  </div>
                  <Button size="sm" className="gap-1.5" onClick={() => openBuyerDialog()}>
                    <Plus className="size-4" />
                    {t('masters.buyer.add')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              <div className="overflow-x-auto scrollbar-thin">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b-2 border-earth/20 hover:bg-transparent">
                      <SortableHeader col="id" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>ID</SortableHeader>
                      <SortableHeader col="name" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.buyer.colName')}</SortableHeader>
                      <SortableHeader col="shopName" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.buyer.colShopName')}</SortableHeader>
                      <SortableHeader col="mobile" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.buyer.colMobile')}</SortableHeader>
                      <SortableHeader col="marketArea" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.buyer.colMarketArea')}</SortableHeader>
                      <SortableHeader col="creditLimit" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.buyer.colCreditLimit')}</SortableHeader>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-earth text-right">{t('common.actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBuyers.length === 0 ? (
                      <TableRow><TableCell colSpan={7} className="text-center py-10 text-muted-foreground">{t('masters.buyer.noData')}</TableCell></TableRow>
                    ) : (
                      filteredBuyers.map((b, i) => (
                        <TableRow key={b.id} className={rowCls(i)}>
                          <TableCell className="font-mono text-xs text-muted-foreground">{b.id}</TableCell>
                          <TableCell className="font-medium text-sm">{b.name}</TableCell>
                          <TableCell className="text-sm">{b.shopName || '—'}</TableCell>
                          <TableCell className="font-mono text-sm">{b.mobile}</TableCell>
                          <TableCell className="text-sm">{b.marketArea || '—'}</TableCell>
                          <TableCell className="font-semibold text-sm text-saffron">{formatIndianCurrency(b.creditLimit, language)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Tooltip><TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8" onClick={() => openBuyerDialog(b)}>
                                  <Edit className="size-3.5 text-earth" />
                                </Button>
                              </TooltipTrigger><TooltipContent>{t('masters.buyer.edit')}</TooltipContent></Tooltip>
                              <Tooltip><TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8 hover:bg-destructive/10" onClick={() => { setDeleteTarget({ type: 'buyer', id: b.id, name: b.name }); setDeleteDialogOpen(true) }}>
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
                              </TooltipTrigger><TooltipContent>{t('masters.buyer.delete')}</TooltipContent></Tooltip>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="px-6 pt-2 text-xs text-muted-foreground">
                {t('masters.showingPrefix')} {filteredBuyers.length} {t('masters.showingOf')} {buyerList.length} {t('masters.buyer.typePlural').toLowerCase()}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════════════════
            GRADE TAB
        ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="grade">
          <Card className="border-earth/20 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Tag className="size-5 text-earth" />
                  {t('masters.grade.title')}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input placeholder={t('masters.grade.searchPlaceholder')} className="pl-8 h-9 w-48 sm:w-64 text-sm" value={gradeSearch} onChange={(e) => setGradeSearch(e.target.value)} />
                    {gradeSearch && (
                      <Button variant="ghost" size="icon" className="absolute right-0.5 top-1/2 -translate-y-1/2 size-7" onClick={() => setGradeSearch('')}>
                        <X className="size-3.5" />
                      </Button>
                    )}
                  </div>
                  <Button size="sm" className="gap-1.5" onClick={() => openGradeDialog()}>
                    <Plus className="size-4" />
                    {t('masters.grade.add')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              <div className="overflow-x-auto scrollbar-thin">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b-2 border-earth/20 hover:bg-transparent">
                      <SortableHeader col="id" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>ID</SortableHeader>
                      <SortableHeader col="name" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.grade.colName')}</SortableHeader>
                      <SortableHeader col="description" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.grade.colDescription')}</SortableHeader>
                      <SortableHeader col="active" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('common.status')}</SortableHeader>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-earth text-right">{t('common.actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredGrades.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground">{t('masters.grade.noData')}</TableCell></TableRow>
                    ) : (
                      filteredGrades.map((g, i) => (
                        <TableRow key={g.id} className={rowCls(i)}>
                          <TableCell className="font-mono text-xs text-muted-foreground">{g.id}</TableCell>
                          <TableCell>
                            <Badge className="bg-onion/15 text-onion border-onion/30 hover:bg-onion/20 font-semibold" variant="outline">
                              {g.name}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">{g.description}</TableCell>
                          <TableCell>
                            <Badge className={`text-xs ${g.active ? 'bg-harvest/15 text-harvest border-harvest/30 hover:bg-harvest/20' : 'bg-muted text-muted-foreground'}`} variant="outline">
                              {g.active ? t('common.active') : t('common.inactive')}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Tooltip><TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8" onClick={() => openGradeDialog(g)}>
                                  <Edit className="size-3.5 text-earth" />
                                </Button>
                              </TooltipTrigger><TooltipContent>{t('masters.grade.edit')}</TooltipContent></Tooltip>
                              <Tooltip><TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8 hover:bg-destructive/10" onClick={() => { setDeleteTarget({ type: 'grade', id: g.id, name: g.name }); setDeleteDialogOpen(true) }}>
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
                              </TooltipTrigger><TooltipContent>{t('masters.grade.delete')}</TooltipContent></Tooltip>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="px-6 pt-2 text-xs text-muted-foreground">
                {t('masters.showingPrefix')} {filteredGrades.length} {t('masters.showingOf')} {gradeList.length} {t('masters.grade.typePlural').toLowerCase()} &middot; {t('masters.grade.defaultGrades')}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════════════════
            EXPENSE TAB
        ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="expense">
          <Card className="border-earth/20 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Receipt className="size-5 text-earth" />
                  {t('masters.expense.title')}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input placeholder={t('masters.expense.searchPlaceholder')} className="pl-8 h-9 w-48 sm:w-64 text-sm" value={expenseSearch} onChange={(e) => setExpenseSearch(e.target.value)} />
                    {expenseSearch && (
                      <Button variant="ghost" size="icon" className="absolute right-0.5 top-1/2 -translate-y-1/2 size-7" onClick={() => setExpenseSearch('')}>
                        <X className="size-3.5" />
                      </Button>
                    )}
                  </div>
                  <Button size="sm" className="gap-1.5" onClick={() => openExpenseDialog()}>
                    <Plus className="size-4" />
                    {t('masters.expense.add')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              <div className="overflow-x-auto scrollbar-thin">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b-2 border-earth/20 hover:bg-transparent">
                      <SortableHeader col="id" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>ID</SortableHeader>
                      <SortableHeader col="name" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.expense.colType')}</SortableHeader>
                      <SortableHeader col="category" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.expense.colCategory')}</SortableHeader>
                      <SortableHeader col="defaultAmount" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.expense.colDefaultAmount')}</SortableHeader>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-earth text-right">{t('common.actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredExpenses.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground">{t('masters.expense.noData')}</TableCell></TableRow>
                    ) : (
                      filteredExpenses.map((ex, i) => (
                        <TableRow key={ex.id} className={rowCls(i)}>
                          <TableCell className="font-mono text-xs text-muted-foreground">{ex.id}</TableCell>
                          <TableCell className="font-medium text-sm">{ex.name}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs border-saffron/30 text-saffron">{ex.category}</Badge>
                          </TableCell>
                          <TableCell className="font-semibold text-sm text-saffron">{ex.defaultAmount > 0 ? formatIndianCurrency(ex.defaultAmount, language) : '—'}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Tooltip><TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8" onClick={() => openExpenseDialog(ex)}>
                                  <Edit className="size-3.5 text-earth" />
                                </Button>
                              </TooltipTrigger><TooltipContent>{t('masters.expense.edit')}</TooltipContent></Tooltip>
                              <Tooltip><TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8 hover:bg-destructive/10" onClick={() => { setDeleteTarget({ type: 'expense', id: ex.id, name: ex.name }); setDeleteDialogOpen(true) }}>
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
                              </TooltipTrigger><TooltipContent>{t('masters.expense.delete')}</TooltipContent></Tooltip>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="px-6 pt-2 text-xs text-muted-foreground">
                {t('masters.showingPrefix')} {filteredExpenses.length} {t('masters.showingOf')} {expenseList.length} {t('masters.expense.typePlural').toLowerCase()}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════════════════
            VEHICLE TAB
        ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="vehicle">
          <Card className="border-earth/20 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Truck className="size-5 text-earth" />
                  {t('masters.vehicle.title')}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input placeholder={t('masters.vehicle.searchPlaceholder')} className="pl-8 h-9 w-48 sm:w-64 text-sm" value={vehicleSearch} onChange={(e) => setVehicleSearch(e.target.value)} />
                    {vehicleSearch && (
                      <Button variant="ghost" size="icon" className="absolute right-0.5 top-1/2 -translate-y-1/2 size-7" onClick={() => setVehicleSearch('')}>
                        <X className="size-3.5" />
                      </Button>
                    )}
                  </div>
                  <Button size="sm" className="gap-1.5" onClick={() => openVehicleDialog()}>
                    <Plus className="size-4" />
                    {t('masters.vehicle.add')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              <div className="overflow-x-auto scrollbar-thin">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b-2 border-earth/20 hover:bg-transparent">
                      <SortableHeader col="id" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>ID</SortableHeader>
                      <SortableHeader col="number" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.vehicle.colNumber')}</SortableHeader>
                      <SortableHeader col="driverName" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.vehicle.colDriverName')}</SortableHeader>
                      <SortableHeader col="driverMobile" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.vehicle.colDriverMobile')}</SortableHeader>
                      <SortableHeader col="transportName" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.vehicle.colTransportName')}</SortableHeader>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-earth text-right">{t('common.actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredVehicles.length === 0 ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">{t('masters.vehicle.noData')}</TableCell></TableRow>
                    ) : (
                      filteredVehicles.map((v, i) => (
                        <TableRow key={v.id} className={rowCls(i)}>
                          <TableCell className="font-mono text-xs text-muted-foreground">{v.id}</TableCell>
                          <TableCell className="font-mono font-semibold text-sm text-earth">{v.number}</TableCell>
                          <TableCell className="text-sm">{v.driverName}</TableCell>
                          <TableCell className="font-mono text-sm">{v.driverMobile}</TableCell>
                          <TableCell className="text-sm">{v.transportName}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Tooltip><TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8" onClick={() => openVehicleDialog(v)}>
                                  <Edit className="size-3.5 text-earth" />
                                </Button>
                              </TooltipTrigger><TooltipContent>{t('masters.vehicle.edit')}</TooltipContent></Tooltip>
                              <Tooltip><TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8 hover:bg-destructive/10" onClick={() => { setDeleteTarget({ type: 'vehicle', id: v.id, name: v.number }); setDeleteDialogOpen(true) }}>
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
                              </TooltipTrigger><TooltipContent>{t('masters.vehicle.delete')}</TooltipContent></Tooltip>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="px-6 pt-2 text-xs text-muted-foreground">
                {t('masters.showingPrefix')} {filteredVehicles.length} {t('masters.showingOf')} {vehicleList.length} {t('masters.vehicle.typePlural').toLowerCase()}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════════════════
            GODOWN TAB
        ═══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="godown">
          <Card className="border-earth/20 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Warehouse className="size-5 text-earth" />
                  {t('masters.godown.title')}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input placeholder={t('masters.godown.searchPlaceholder')} className="pl-8 h-9 w-48 sm:w-64 text-sm" value={godownSearch} onChange={(e) => setGodownSearch(e.target.value)} />
                    {godownSearch && (
                      <Button variant="ghost" size="icon" className="absolute right-0.5 top-1/2 -translate-y-1/2 size-7" onClick={() => setGodownSearch('')}>
                        <X className="size-3.5" />
                      </Button>
                    )}
                  </div>
                  <Button size="sm" className="gap-1.5" onClick={() => openGodownDialog()}>
                    <Plus className="size-4" />
                    {t('masters.godown.add')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              <div className="overflow-x-auto scrollbar-thin">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b-2 border-earth/20 hover:bg-transparent">
                      <SortableHeader col="id" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>ID</SortableHeader>
                      <SortableHeader col="name" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.godown.colName')}</SortableHeader>
                      <SortableHeader col="location" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.godown.colLocation')}</SortableHeader>
                      <SortableHeader col="capacity" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.godown.colCapacity')}</SortableHeader>
                      <SortableHeader col="currentStock" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('masters.godown.colCurrentStock')}</SortableHeader>
                      <SortableHeader col="status" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>{t('common.status')}</SortableHeader>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-earth text-right">{t('common.actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredGodowns.length === 0 ? (
                      <TableRow><TableCell colSpan={7} className="text-center py-10 text-muted-foreground">{t('masters.godown.noData')}</TableCell></TableRow>
                    ) : (
                      filteredGodowns.map((g, i) => (
                        <TableRow key={g.id} className={rowCls(i)}>
                          <TableCell className="font-mono text-xs text-muted-foreground">{g.id}</TableCell>
                          <TableCell className="font-medium text-sm">{g.name}</TableCell>
                          <TableCell className="text-sm">{g.location}</TableCell>
                          <TableCell className="font-mono text-sm">{localeNum(g.capacity)} kg</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm">{localeNum(g.currentStock)} kg</span>
                              <Badge
                                variant="outline"
                                className={`text-[10px] ${
                                  g.currentStock / g.capacity > 0.8
                                    ? 'border-destructive/30 text-destructive'
                                    : g.currentStock / g.capacity > 0.5
                                    ? 'border-amber-500/30 text-amber-600'
                                    : 'border-harvest/30 text-harvest'
                                }`}
                              >
                                {Math.round((g.currentStock / g.capacity) * 100)}%
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={`text-xs ${g.status === 'Active' ? 'bg-harvest/15 text-harvest border-harvest/30 hover:bg-harvest/20' : 'bg-muted text-muted-foreground'}`} variant="outline">
                              {g.status === 'Active' ? t('common.active') : t('common.inactive')}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Tooltip><TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8" onClick={() => openGodownDialog(g)}>
                                  <Edit className="size-3.5 text-earth" />
                                </Button>
                              </TooltipTrigger><TooltipContent>{t('masters.godown.edit')}</TooltipContent></Tooltip>
                              <Tooltip><TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8 hover:bg-destructive/10" onClick={() => { setDeleteTarget({ type: 'godown', id: g.id, name: g.name }); setDeleteDialogOpen(true) }}>
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
                              </TooltipTrigger><TooltipContent>{t('masters.godown.delete')}</TooltipContent></Tooltip>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="px-6 pt-2 text-xs text-muted-foreground">
                {t('masters.showingPrefix')} {filteredGodowns.length} {t('masters.showingOf')} {godownList.length} {t('masters.godown.typePlural').toLowerCase()}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ═══════════════════════════════════════════════════════════════════
          DIALOGS
      ═══════════════════════════════════════════════════════════════════ */}

      {/* ── Supplier Dialog ── */}
      <Dialog open={supplierDialogOpen} onOpenChange={setSupplierDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="size-5 text-earth" />
              {editingSupplier ? t('masters.supplier.editTitle') : t('masters.supplier.addTitle')}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="s-name" className="text-sm font-medium">{t('masters.supplier.nameLabel')} <span className="text-destructive">*</span></Label>
                <Input id="s-name" value={sName} onChange={(e) => setSName(e.target.value)} placeholder={t('masters.supplier.namePlaceholder')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="s-place" className="text-sm font-medium">{t('masters.supplier.placeLabel')} <span className="text-destructive">*</span></Label>
                <Select value={sPlace} onValueChange={setSPlace}>
                  <SelectTrigger id="s-place"><SelectValue placeholder={t('masters.supplier.selectPlace')} /></SelectTrigger>
                  <SelectContent>
                    {placeOptions.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="s-mobile" className="text-sm font-medium">{t('masters.supplier.mobileLabel')} <span className="text-destructive">*</span></Label>
                <Input id="s-mobile" value={sMobile} onChange={(e) => setSMobile(e.target.value)} placeholder={t('masters.supplier.mobilePlaceholder')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="s-alt_mobile" className="text-sm font-medium">{t('masters.supplier.altMobileLabel')}</Label>
                <Input id="s-alt_mobile" value={sAltMobile} onChange={(e) => setSAltMobile(e.target.value)} placeholder={t('masters.supplier.altMobilePlaceholder')} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-address" className="text-sm font-medium">{t('masters.supplier.addressLabel')}</Label>
              <Textarea id="s-address" value={sAddress} onChange={(e) => setSAddress(e.target.value)} placeholder={t('masters.supplier.addressPlaceholder')} rows={2} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="s-commission" className="text-sm font-medium">{t('masters.supplier.commissionLabel')} <span className="text-destructive">*</span></Label>
                <Input id="s-commission" type="number" min={0} max={100} step={0.5} value={sCommissionPct} onChange={(e) => setSCommissionPct(Number(e.target.value))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="s-grade" className="text-sm font-medium">{t('masters.supplier.preferredGradeLabel')}</Label>
                <Select value={sPreferredGrade} onValueChange={setSPreferredGrade}>
                  <SelectTrigger id="s-grade"><SelectValue placeholder={t('masters.supplier.selectGrade')} /></SelectTrigger>
                  <SelectContent>
                    {gradeOptions.map((gr) => <SelectItem key={gr} value={gr}>{gr}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-remarks" className="text-sm font-medium">{t('common.remarks')}</Label>
              <Textarea id="s-remarks" value={sRemarks} onChange={(e) => setSRemarks(e.target.value)} placeholder={t('masters.remarksPlaceholder')} rows={2} />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label htmlFor="s-active" className="text-sm font-medium">{t('masters.supplier.activeStatusLabel')}</Label>
                <p className="text-xs text-muted-foreground">{t('masters.supplier.activeStatusDesc')}</p>
              </div>
              <Switch id="s-active" checked={sActive} onCheckedChange={setSActive} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setSupplierDialogOpen(false)}>{t('common.cancel')}</Button>
            <Button onClick={saveSupplier} disabled={!sName.trim() || !sPlace.trim() || !sMobile.trim()}>
              {editingSupplier ? t('masters.supplier.update') : t('masters.supplier.addBtn')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Buyer Dialog ── */}
      <Dialog open={buyerDialogOpen} onOpenChange={setBuyerDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCheck className="size-5 text-earth" />
              {editingBuyer ? t('masters.buyer.editTitle') : t('masters.buyer.addTitle')}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="b-name" className="text-sm font-medium">{t('masters.buyer.nameLabel')} <span className="text-destructive">*</span></Label>
                <Input id="b-name" value={bName} onChange={(e) => setBName(e.target.value)} placeholder={t('masters.buyer.namePlaceholder')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="b-shop" className="text-sm font-medium">{t('masters.buyer.shopNameLabel')}</Label>
                <Input id="b-shop" value={bShopName} onChange={(e) => setBShopName(e.target.value)} placeholder={t('masters.buyer.shopPlaceholder')} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="b-mobile" className="text-sm font-medium">{t('masters.buyer.mobileLabel')} <span className="text-destructive">*</span></Label>
                <Input id="b-mobile" value={bMobile} onChange={(e) => setBMobile(e.target.value)} placeholder={t('masters.buyer.mobilePlaceholder')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="b-market" className="text-sm font-medium">{t('masters.buyer.marketAreaLabel')}</Label>
                <Input id="b-market" value={bMarketArea} onChange={(e) => setBMarketArea(e.target.value)} placeholder={t('masters.buyer.marketPlaceholder')} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="b-address" className="text-sm font-medium">{t('masters.buyer.addressLabel')}</Label>
              <Textarea id="b-address" value={bAddress} onChange={(e) => setBAddress(e.target.value)} placeholder={t('masters.buyer.addressPlaceholder')} rows={2} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="b-credit" className="text-sm font-medium">{t('masters.buyer.creditLimitLabel')}</Label>
                <Input id="b-credit" type="number" min={0} value={bCreditLimit} onChange={(e) => setBCreditLimit(Number(e.target.value))} placeholder="0" />
                {bCreditLimit > 0 && <p className="text-xs text-muted-foreground">{formatIndianCurrency(bCreditLimit, language)}</p>}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="b-remarks" className="text-sm font-medium">{t('common.remarks')}</Label>
              <Textarea id="b-remarks" value={bRemarks} onChange={(e) => setBRemarks(e.target.value)} placeholder={t('masters.remarksPlaceholder')} rows={2} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setBuyerDialogOpen(false)}>{t('common.cancel')}</Button>
            <Button onClick={saveBuyer} disabled={!bName.trim() || !bMobile.trim()}>
              {editingBuyer ? t('masters.buyer.update') : t('masters.buyer.addBtn')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Grade Dialog ── */}
      <Dialog open={gradeDialogOpen} onOpenChange={setGradeDialogOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Tag className="size-5 text-earth" />
              {editingGrade ? t('masters.grade.editTitle') : t('masters.grade.addTitle')}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="g-name" className="text-sm font-medium">{t('masters.grade.nameLabel')} <span className="text-destructive">*</span></Label>
              <Input id="g-name" value={gName} onChange={(e) => setGName(e.target.value)} placeholder={t('masters.grade.namePlaceholder')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="g-desc" className="text-sm font-medium">{t('masters.grade.descriptionLabel')}</Label>
              <Textarea id="g-desc" value={gDescription} onChange={(e) => setGDescription(e.target.value)} placeholder={t('masters.grade.descriptionPlaceholder')} rows={2} />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label htmlFor="g-active" className="text-sm font-medium">{t('masters.grade.activeStatusLabel')}</Label>
                <p className="text-xs text-muted-foreground">{t('masters.grade.activeStatusDesc')}</p>
              </div>
              <Switch id="g-active" checked={gActive} onCheckedChange={setGActive} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setGradeDialogOpen(false)}>{t('common.cancel')}</Button>
            <Button onClick={saveGrade} disabled={!gName.trim()}>
              {editingGrade ? t('masters.grade.update') : t('masters.grade.addBtn')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Expense Dialog ── */}
      <Dialog open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="size-5 text-earth" />
              {editingExpense ? t('masters.expense.editTitle') : t('masters.expense.addTitle')}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="e-name" className="text-sm font-medium">{t('masters.expense.nameLabel')} <span className="text-destructive">*</span></Label>
              <Input id="e-name" value={eName} onChange={(e) => setEName(e.target.value)} placeholder={t('masters.expense.namePlaceholder')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="e-category" className="text-sm font-medium">{t('masters.expense.categoryLabel')}</Label>
              <Select value={eCategory} onValueChange={setECategory}>
                <SelectTrigger id="e-category"><SelectValue placeholder={t('masters.expense.selectCategory')} /></SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="e-amount" className="text-sm font-medium">{t('masters.expense.defaultAmountLabel')}</Label>
              <Input id="e-amount" type="number" min={0} value={eDefaultAmount} onChange={(e) => setEDefaultAmount(Number(e.target.value))} placeholder="0" />
              {eDefaultAmount > 0 && <p className="text-xs text-muted-foreground">{formatIndianCurrency(eDefaultAmount, language)}</p>}
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setExpenseDialogOpen(false)}>{t('common.cancel')}</Button>
            <Button onClick={saveExpense} disabled={!eName.trim()}>
              {editingExpense ? t('masters.expense.update') : t('masters.expense.addBtn')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Vehicle Dialog ── */}
      <Dialog open={vehicleDialogOpen} onOpenChange={setVehicleDialogOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Truck className="size-5 text-earth" />
              {editingVehicle ? t('masters.vehicle.editTitle') : t('masters.vehicle.addTitle')}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="v-number" className="text-sm font-medium">{t('masters.vehicle.numberLabel')} <span className="text-destructive">*</span></Label>
              <Input id="v-number" value={vNumber} onChange={(e) => setVNumber(e.target.value)} placeholder={t('masters.vehicle.numberPlaceholder')} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="v-driver" className="text-sm font-medium">{t('masters.vehicle.driverNameLabel')}</Label>
                <Input id="v-driver" value={vDriverName} onChange={(e) => setVDriverName(e.target.value)} placeholder={t('masters.vehicle.driverPlaceholder')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="v-dmobile" className="text-sm font-medium">{t('masters.vehicle.driverMobileLabel')}</Label>
                <Input id="v-dmobile" value={vDriverMobile} onChange={(e) => setVDriverMobile(e.target.value)} placeholder={t('masters.vehicle.driverMobilePlaceholder')} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-transport" className="text-sm font-medium">{t('masters.vehicle.transportNameLabel')}</Label>
              <Input id="v-transport" value={vTransportName} onChange={(e) => setVTransportName(e.target.value)} placeholder={t('masters.vehicle.transportPlaceholder')} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setVehicleDialogOpen(false)}>{t('common.cancel')}</Button>
            <Button onClick={saveVehicle} disabled={!vNumber.trim()}>
              {editingVehicle ? t('masters.vehicle.update') : t('masters.vehicle.addBtn')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Godown Dialog ── */}
      <Dialog open={godownDialogOpen} onOpenChange={setGodownDialogOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Warehouse className="size-5 text-earth" />
              {editingGodown ? t('masters.godown.editTitle') : t('masters.godown.addTitle')}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="gd-name" className="text-sm font-medium">{t('masters.godown.nameLabel')} <span className="text-destructive">*</span></Label>
              <Input id="gd-name" value={gdName} onChange={(e) => setGdName(e.target.value)} placeholder={t('masters.godown.namePlaceholder')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gd-location" className="text-sm font-medium">{t('masters.godown.locationLabel')} <span className="text-destructive">*</span></Label>
              <Input id="gd-location" value={gdLocation} onChange={(e) => setGdLocation(e.target.value)} placeholder={t('masters.godown.locationPlaceholder')} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gd-capacity" className="text-sm font-medium">{t('masters.godown.capacityLabel')} <span className="text-destructive">*</span></Label>
                <Input id="gd-capacity" type="number" min={0} value={gdCapacity} onChange={(e) => setGdCapacity(Number(e.target.value))} placeholder="0" />
                {gdCapacity > 0 && <p className="text-xs text-muted-foreground">{localeNum(gdCapacity)} kg</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="gd-status" className="text-sm font-medium">{t('common.status')}</Label>
                <Select value={gdStatus} onValueChange={setGdStatus}>
                  <SelectTrigger id="gd-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {godownStatusOptions.map((s) => <SelectItem key={s} value={s}>{s === 'Active' ? t('common.active') : t('common.inactive')}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setGodownDialogOpen(false)}>{t('common.cancel')}</Button>
            <Button onClick={saveGodown} disabled={!gdName.trim() || !gdLocation.trim()}>
              {editingGodown ? t('masters.godown.update') : t('masters.godown.addBtn')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirmation Dialog ── */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        itemName={deleteTarget?.name ?? ''}
        t={t}
      />
    </div>
  )
}
