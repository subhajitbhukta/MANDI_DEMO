'use client'

import {
  Package,
  IndianRupee,
  FileText,
  Warehouse,
  TrendingUp,
  Receipt,
  Truck,
  AlertTriangle,
  UserCheck,
  Users,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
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
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

import {
  dashboardStats,
  topSuppliers,
  topBuyers,
  stockData,
  monthlyCommissionData,
  dailySalesData,
  supplierWiseBusiness,
} from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'

// ── Design System Constants ─────────────────────────────────
const COLORS = {
  onionBrown: '#C4652A',
  deepEarth: '#3D2B1F',
  amberGold: '#D4A03C',
  harvestGreen: '#6B8E23',
  saffron: '#CD853F',
  darkBorder: '#2A1810',
  saddleBrown: '#8B4513',
}

const CHART_COLORS = ['#C4652A', '#D4A03C', '#8B6914', '#6B8E23', '#CD853F']

const formatINR = (n) => '₹' + n.toLocaleString('en-IN')

// ── Types ──────────────────────────────────────────────────

// ── Row 1: KPI Cards ──────────────────────────────────────
const kpiCards = [
  {
    label: 'Today Consignments',
    value: String(dashboardStats.todayConsignments),
    change: '+12%',
    changeType: 'up',
    icon: Package,
    borderColor: COLORS.amberGold,
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-700',
    page: 'consignment',
  },
  {
    label: 'Today Sales',
    value: formatINR(dashboardStats.todaySales),
    change: '+8.5%',
    changeType: 'up',
    icon: IndianRupee,
    borderColor: COLORS.harvestGreen,
    iconBg: 'bg-lime-100',
    iconColor: 'text-lime-700',
    page: 'sales-proceeding',
  },
  {
    label: 'Pending Challans',
    value: String(dashboardStats.pendingChallans),
    change: '-2',
    changeType: 'down',
    icon: FileText,
    borderColor: COLORS.saffron,
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-700',
    page: 'challan',
  },
  {
    label: 'Current Stock',
    value: dashboardStats.currentStock.toLocaleString('en-IN') + ' kg',
    change: '-3.2%',
    changeType: 'down',
    icon: Warehouse,
    borderColor: COLORS.saddleBrown,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-900',
    page: 'stock',
  },
  {
    label: 'Commission Earned',
    value: formatINR(dashboardStats.commissionEarned),
    change: '+15.3%',
    changeType: 'up',
    icon: TrendingUp,
    borderColor: COLORS.onionBrown,
    iconBg: 'bg-red-50',
    iconColor: 'text-red-700',
    page: 'reports',
  },
]

// ── Row 2: Mini Metric Cards ──────────────────────────────
const miniCards = [
  {
    label: 'Expenses Today',
    value: formatINR(dashboardStats.expensesToday),
    change: '+5.1%',
    changeType: 'up',
    icon: Receipt,
    accentColor: '#DC2626',
    iconBg: 'bg-red-50',
    iconColor: 'text-red-600',
    page: 'expenses',
  },
  {
    label: 'Lorry Inward',
    value: String(dashboardStats.lorryInward),
    change: '+1',
    changeType: 'up',
    icon: Truck,
    accentColor: '#2563EB',
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    page: 'consignment',
  },
  {
    label: 'Low Stock Alerts',
    value: String(dashboardStats.lowStockAlerts),
    change: '+2',
    changeType: 'up',
    icon: AlertTriangle,
    accentColor: '#D97706',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    page: 'stock',
  },
  {
    label: 'Top Supplier',
    value: 'Ramesh Patil',
    change: '₹2,83,000',
    changeType: 'up',
    icon: UserCheck,
    accentColor: '#16A34A',
    iconBg: 'bg-green-50',
    iconColor: 'text-green-700',
    page: 'master-supplier',
  },
  {
    label: 'Top Buyer',
    value: 'Shree Ganesh',
    change: '₹95,550',
    changeType: 'up',
    icon: Users,
    accentColor: '#7C3AED',
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    page: 'master-buyer',
  },
]

// ── Quick actions config ───────────────────────────────────
const quickActions = [
  { label: 'New Consignment', icon: Package, page: 'consignment' },
  { label: 'Create Challan', icon: FileText, page: 'challan' },
  { label: 'Add Expense', icon: Receipt, page: 'expenses' },
  { label: 'Sales Proceeding', icon: IndianRupee, page: 'sales-proceeding' },
  { label: 'Stock Report', icon: Warehouse, page: 'stock' },
  { label: 'Inventory Report', icon: BarChart3, page: 'reports' },
]

// ── Custom Pie Chart Label Renderer ────────────────────────
const RADIAN = Math.PI / 180
const renderCustomizedLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={11}
      fontWeight={700}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

// ── Custom Earthy Tooltip ─────────────────────────────────
function EarthyTooltip({
  active,
  payload,
  label,
  valuePrefix = '',
  valueSuffix = '',
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-amber-200/60 bg-gradient-to-br from-white to-amber-50/80 p-3 shadow-lg">
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800/60">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2">
          <span
            className="inline-block size-2.5 rounded-full"
            style={{ backgroundColor: entry.color || COLORS.onionBrown }}
          />
          <p className="text-sm font-bold" style={{ color: entry.color || COLORS.deepEarth }}>
            {entry.name}: {valuePrefix}
            {entry.value.toLocaleString('en-IN')}{valueSuffix}
          </p>
        </div>
      ))}
    </div>
  )
}

// ── Donut Center Label Component ──────────────────────────
function DonutCenterLabel({ cx, cy }) {
  return (
    <g>
      <text x={cx} y={cy - 8} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={800} fill={COLORS.deepEarth}>
        {dashboardStats.currentStock.toLocaleString('en-IN')}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={500} fill="#92400e">
        kg total
      </text>
    </g>
  )
}

// ── Main Dashboard Component ──────────────────────────────
export default function Dashboard() {
  const { setCurrentPage } = useAppStore()

  return (
    <div className="space-y-6">
      {/* ══════════════════════════════════════════════════════
          PAGE HEADER
          ══════════════════════════════════════════════════════ */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            M/s Mahalakshmi Onion Commission &mdash; Live Overview
          </p>
        </div>
        <Badge
          variant="outline"
          className="w-fit gap-2 border-amber-200/60 bg-gradient-to-r from-amber-50 to-white px-3 py-1.5 text-xs font-medium text-amber-800 shadow-sm"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          Live &middot;{' '}
          {new Date().toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </Badge>
      </div>

      {/* ══════════════════════════════════════════════════════
          ROW 1: KPI SUMMARY CARDS
          ══════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {kpiCards.map((card) => (
          <KpiCard key={card.label} config={card} onClick={() => setCurrentPage(card.page)} />
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════
          ROW 2: MINI METRIC CARDS
          ══════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {miniCards.map((card) => (
          <MiniMetricCard key={card.label} config={card} onClick={() => setCurrentPage(card.page)} />
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════
          QUICK ACTIONS
          ══════════════════════════════════════════════════════ */}
      <Card className="rounded-xl border border-amber-100/50 shadow-sm">
        <CardContent className="px-5 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="mr-1 flex items-center gap-1.5 text-sm font-semibold text-amber-900/70">
              <Activity className="size-4 text-amber-600" />
              Quick Actions
            </span>
            <div className="h-5 w-px bg-amber-200/60" />
            {quickActions.map((action) => (
              <Button
                key={action.label}
                variant="outline"
                size="sm"
                className="gap-2 rounded-full border-amber-200/50 bg-gradient-to-r from-white to-amber-50/40 px-4 text-amber-900/80 shadow-sm transition-all duration-200 hover:border-amber-300 hover:from-amber-50 hover:to-amber-100/60 hover:text-amber-900 hover:shadow-md"
                onClick={() => setCurrentPage(action.page)}
              >
                <action.icon className="size-3.5" />
                {action.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ══════════════════════════════════════════════════════
          CHARTS SECTION (2×2)
          ══════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* ─── Grade-wise Stock (Donut PieChart) ────────────── */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="size-3 rounded-full" style={{ backgroundColor: COLORS.onionBrown }} />
              Grade-wise Stock Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stockData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    labelLine={false}
                    label={renderCustomizedLabel}
                    dataKey="closingStock"
                    nameKey="grade"
                    stroke="none"
                  >
                    {stockData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={<EarthyTooltip valueSuffix=" kg" />}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => (
                      <span className="text-xs font-medium text-foreground/70">
                        Grade {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Center label overlay */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center pr-[2px] pt-5">
                <div className="text-center">
                  <p className="text-xl font-extrabold tracking-tight" style={{ color: COLORS.deepEarth }}>
                    {dashboardStats.currentStock.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-amber-700/50">kg total</p>
                </div>
              </div>
            </div>
            {/* Stock breakdown chips */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
              {stockData.map((item, i) => (
                <div key={item.grade} className="flex items-center gap-1.5">
                  <span
                    className="inline-block size-2.5 rounded-sm shadow-sm"
                    style={{ backgroundColor: CHART_COLORS[i] }}
                  />
                  <span className="text-xs font-medium text-muted-foreground">
                    {item.grade}: <span className="font-bold text-foreground/80">{item.closingStock.toLocaleString('en-IN')} kg</span>
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* ─── Monthly Commission (BarChart) ───────────────── */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="size-3 rounded-full" style={{ backgroundColor: COLORS.amberGold }} />
              Monthly Commission Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyCommissionData} barSize={36}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5e6d3" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: '#92400e' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#92400e' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip content={<EarthyTooltip valuePrefix="₹" />} />
                  <Bar
                    dataKey="commission"
                    name="Commission"
                    radius={[8, 8, 0, 0]}
                  >
                    {monthlyCommissionData.map((_, index) => (
                      <Cell key={`bar-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* ─── Daily Sales Trend (AreaChart with gradient) ── */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="size-3 rounded-full" style={{ backgroundColor: COLORS.harvestGreen }} />
              Daily Sales Trend (This Week)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySalesData}>
                  <defs>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C4652A" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#C4652A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5e6d3" />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 12, fill: '#92400e' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#92400e' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip content={<EarthyTooltip valuePrefix="₹" />} />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    name="Sales"
                    stroke="#C4652A"
                    strokeWidth={3}
                    fill="url(#salesGradient)"
                    dot={{ fill: '#C4652A', r: 5, strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 7, stroke: '#C4652A', strokeWidth: 2, fill: '#fff' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* ─── Supplier-wise Business (Horizontal BarChart) ── */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="size-3 rounded-full" style={{ backgroundColor: COLORS.saffron }} />
              Supplier-wise Business
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={supplierWiseBusiness} layout="vertical" barSize={24}>
                  <defs>
                    <linearGradient id="supplierGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#C4652A" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="#D4A03C" stopOpacity={0.8} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f5e6d3" />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: '#92400e' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#3D2B1F' }}
                    axisLine={false}
                    tickLine={false}
                    width={115}
                  />
                  <Tooltip content={<EarthyTooltip valuePrefix="₹" />} />
                  <Bar
                    dataKey="value"
                    name="Business Value"
                    radius={[0, 8, 8, 0]}
                  >
                    {supplierWiseBusiness.map((_, index) => (
                      <Cell key={`hbar-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ══════════════════════════════════════════════════════
          BOTTOM TABLES (2 COLUMNS)
          ══════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* ─── Top 5 Suppliers ─────────────────────────────── */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="size-3 rounded-full" style={{ backgroundColor: COLORS.harvestGreen }} />
              Top 5 Suppliers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-amber-100/60 hover:bg-transparent">
                  <TableHead className="w-10">Rank</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="text-right">Total Value</TableHead>
                  <TableHead className="text-center">Consignments</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topSuppliers.map((s, i) => (
                  <TableRow
                    key={s.name}
                    className="cursor-pointer border-amber-50/40 transition-colors hover:bg-amber-50/40"
                    onClick={() => setCurrentPage('master-supplier')}
                  >
                    <TableCell>
                      <span
                        className="inline-flex size-7 items-center justify-center rounded-lg text-xs font-extrabold text-white shadow-sm"
                        style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                      >
                        {i + 1}
                      </span>
                    </TableCell>
                    <TableCell className="font-semibold text-foreground/90">{s.name}</TableCell>
                    <TableCell className="text-right font-bold tabular-nums text-foreground/80">
                      {formatINR(s.amount)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="secondary"
                        className="border-amber-200/40 bg-amber-50 text-amber-800"
                      >
                        {s.consignments}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* ─── Top 5 Buyers ───────────────────────────────── */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="size-3 rounded-full" style={{ backgroundColor: '#7C3AED' }} />
              Top 5 Buyers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-amber-100/60 hover:bg-transparent">
                  <TableHead className="w-10">Rank</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="text-right">Total Value</TableHead>
                  <TableHead className="text-center">Challans</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topBuyers.map((b, i) => (
                  <TableRow
                    key={b.name}
                    className="cursor-pointer border-amber-50/40 transition-colors hover:bg-amber-50/40"
                    onClick={() => setCurrentPage('master-buyer')}
                  >
                    <TableCell>
                      <span
                        className="inline-flex size-7 items-center justify-center rounded-lg text-xs font-extrabold text-white shadow-sm"
                        style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                      >
                        {i + 1}
                      </span>
                    </TableCell>
                    <TableCell className="font-semibold text-foreground/90">{b.name}</TableCell>
                    <TableCell className="text-right font-bold tabular-nums text-foreground/80">
                      {formatINR(b.amount)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="secondary"
                        className="border-purple-200/40 bg-purple-50 text-purple-800"
                      >
                        {b.challans}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════
// KPI CARD — Premium with gradient border-left & hover
// ══════════════════════════════════════════════════════════
function KpiCard({
  config,
  onClick,
}) {
  const Icon = config.icon

  return (
    <Card
      className="group cursor-pointer overflow-hidden rounded-xl border border-amber-100/50 bg-gradient-to-br from-white to-amber-50/30 shadow-sm transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
      onClick={onClick}
      style={{ borderLeftWidth: 4, borderLeftColor: config.borderColor }}
    >
      <CardContent className="px-4 py-5">
        <div className="flex items-start justify-between">
          {/* Icon in rounded square */}
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${config.iconBg} shadow-sm transition-shadow duration-200 group-hover:shadow-md`}
          >
            <Icon className={`size-5 ${config.iconColor}`} />
          </div>
          {/* Trend indicator */}
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              config.changeType === 'up'
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-red-50 text-red-500'
            }`}
          >
            {config.changeType === 'up' ? (
              <ArrowUpRight className="size-3" />
            ) : (
              <ArrowDownRight className="size-3" />
            )}
            {config.change}
          </span>
        </div>
        {/* Value + Label */}
        <div className="mt-3">
          <p className="text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {config.value}
          </p>
          <p className="mt-0.5 text-xs font-medium text-muted-foreground">
            {config.label}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

// ══════════════════════════════════════════════════════════
// MINI METRIC CARD — Compact with accent styling
// ══════════════════════════════════════════════════════════
function MiniMetricCard({
  config,
  onClick,
}) {
  const Icon = config.icon

  return (
    <Card
      className="group cursor-pointer overflow-hidden rounded-xl border border-amber-100/50 bg-gradient-to-br from-white to-amber-50/20 shadow-sm transition-all duration-200 hover:scale-[1.02] hover:shadow-md"
      onClick={onClick}
      style={{ borderLeftWidth: 3, borderLeftColor: config.accentColor }}
    >
      <CardContent className="flex items-center gap-3 px-4 py-3.5">
        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${config.iconBg} shadow-sm transition-shadow duration-200 group-hover:shadow-md`}
        >
          <Icon className={`size-4 ${config.iconColor}`} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-bold leading-tight tracking-tight tabular-nums text-foreground">
            {config.value}
          </p>
          <div className="flex items-center gap-2">
            <p className="truncate text-[11px] font-medium text-muted-foreground">
              {config.label}
            </p>
            <span
              className={`inline-flex items-center gap-0.5 text-[10px] font-semibold ${
                config.changeType === 'up' ? 'text-emerald-600' : 'text-red-500'
              }`}
            >
              {config.changeType === 'up' ? (
                <ArrowUpRight className="size-2.5" />
              ) : (
                <ArrowDownRight className="size-2.5" />
              )}
              {config.change}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
