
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
const formatDate = (d, locale = 'en-IN') => {
  const dt = new Date(d)
  return dt.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' })
}

// ── Report Types ───────────────────────────────────────────
