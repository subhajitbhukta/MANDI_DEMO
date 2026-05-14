import {
  Users,
  IndianRupee,
  TrendingUp,
  Wallet,
  ArrowDownRight,
  ArrowUpRight,
  Landmark,
  Clock,
} from 'lucide-react'
import { useTranslation } from '@/lib/i18n/use-translation'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
  Cell,
} from 'recharts'

import {
  financeDashboardStats,
  financeMonthlyTrend,
  financeVaddiTrend,
  financeActiveBalanceTrend,
  topFinanceParties,
  financeParties,
  financeAmountWithdrawals,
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

const formatINR = (n) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })

// ── KPI Card Configurations ────────────────────────────────
function getKpiCards(t) {
  return [
    {
      label: t('finance.totalFinanceParties'),
      sublabel: t('finance.totalFinanceParties'),
      value: String(financeDashboardStats.totalFinanceParties),
      change: '+1',
      changeType: 'up',
      icon: Users,
      borderColor: COLORS.amberGold,
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-700',
    },
    {
      label: t('finance.totalFinanceAmount'),
      sublabel: t('finance.totalFinanceAmount'),
      value: formatINR(financeDashboardStats.totalFinanceAmount),
      change: '+10.9%',
      changeType: 'up',
      icon: IndianRupee,
      borderColor: COLORS.harvestGreen,
      iconBg: 'bg-lime-100',
      iconColor: 'text-lime-700',
    },
    {
      label: t('finance.pendingVaddi'),
      sublabel: t('finance.pendingVaddi'),
      value: formatINR(financeDashboardStats.pendingVaddi),
      change: '+8.2%',
      changeType: 'up',
      icon: TrendingUp,
      borderColor: COLORS.saffron,
      iconBg: 'bg-orange-100',
      iconColor: 'text-orange-700',
    },
    {
      label: t('finance.vaddiPaidThisMonth'),
      sublabel: t('finance.vaddiPaidThisMonth'),
      value: formatINR(financeDashboardStats.vaddiPaidThisMonth),
      change: '-12.4%',
      changeType: 'down',
      icon: Wallet,
      borderColor: '#7C3AED',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-700',
    },
    {
      label: t('finance.recentWithdrawals'),
      sublabel: t('finance.recentWithdrawals'),
      value: String(financeDashboardStats.recentWithdrawals),
      change: '-1',
      changeType: 'down',
      icon: ArrowDownRight,
      borderColor: '#DC2626',
      iconBg: 'bg-red-50',
      iconColor: 'text-red-600',
    },
  ]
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

// ── Main Finance Dashboard Component ──────────────────────
export default function FinanceDashboard() {
  const { setCurrentPage } = useAppStore()
  const t = useTranslation()

  // Status badge color for finance parties
  const getStatusBadge = (party) => {
    const isActive = party.active !== false
    return isActive ? (
      <Badge variant="secondary" className="border-emerald-200/40 bg-emerald-50 text-emerald-800">
        Active
      </Badge>
    ) : (
      <Badge variant="secondary" className="border-red-200/40 bg-red-50 text-red-700">
        Settled
      </Badge>
    )
  }

  // Get payment mode badge styling
  const getPaymentBadge = (mode) => {
    const styles = {
      Bank: 'border-blue-200/40 bg-blue-50 text-blue-800',
      Cash: 'border-emerald-200/40 bg-emerald-50 text-emerald-800',
      UPI: 'border-purple-200/40 bg-purple-50 text-purple-800',
    }
    return styles[mode] || 'border-amber-200/40 bg-amber-50 text-amber-800'
  }

  return (
    <div className="space-y-6">
      {/* ══════════════════════════════════════════════════════
          PAGE HEADER
          ══════════════════════════════════════════════════════ */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            {t('finance.dashboard')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('app.companyName')} &mdash; {t('finance.financeAndGodiOverview')}
          </p>
        </div>
        <div className="flex items-center gap-3">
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
          <Badge
            variant="outline"
            className="w-fit gap-1.5 border-saffron-200/60 bg-gradient-to-r from-orange-50 to-white px-3 py-1.5 text-xs font-medium text-orange-800 shadow-sm"
            style={{ borderColor: '#e2c4a0' }}
          >
            <Landmark className="size-3" />
            Top: {financeDashboardStats.topFinanceParty}
          </Badge>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          ROW 1: KPI SUMMARY CARDS
          ══════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {getKpiCards(t).map((card) => (
          <KpiCard key={card.label} config={card} />
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════
          CHARTS SECTION (2×2)
          ══════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* ─── A. Monthly Finance Trend (BarChart) ─────────── */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="size-3 rounded-full" style={{ backgroundColor: COLORS.onionBrown }} />
              Monthly Finance Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financeMonthlyTrend} barSize={28} barGap={4}>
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
                    tickFormatter={(v) => '₹' + (v / 1000).toFixed(0) + 'k'}
                  />
                  <Tooltip content={<EarthyTooltip valuePrefix="₹" />} />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => (
                      <span className="text-xs font-medium text-foreground/70">{value}</span>
                    )}
                  />
                  <Bar
                    dataKey="financeAmount"
                    name="Finance Amount"
                    radius={[6, 6, 0, 0]}
                    fill={COLORS.onionBrown}
                  />
                  <Bar
                    dataKey="vaddiPaid"
                    name="Vaddi Paid"
                    radius={[6, 6, 0, 0]}
                    fill={COLORS.amberGold}
                  />
                  <Bar
                    dataKey="withdrawals"
                    name="Withdrawals"
                    radius={[6, 6, 0, 0]}
                    fill={COLORS.harvestGreen}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* ─── B. Vaddi Payout Trend (AreaChart with gradient) ── */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="size-3 rounded-full" style={{ backgroundColor: COLORS.amberGold }} />
              Vaddi Payout Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={financeVaddiTrend}>
                  <defs>
                    <linearGradient id="vaddiEarnedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.onionBrown} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={COLORS.onionBrown} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="vaddiPaidGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.amberGold} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={COLORS.amberGold} stopOpacity={0} />
                    </linearGradient>
                  </defs>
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
                    tickFormatter={(v) => '₹' + (v / 1000).toFixed(0) + 'k'}
                  />
                  <Tooltip content={<EarthyTooltip valuePrefix="₹" />} />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => (
                      <span className="text-xs font-medium text-foreground/70">{value}</span>
                    )}
                  />
                  <Area
                    type="monotone"
                    dataKey="vaddiEarned"
                    name="Vaddi Earned"
                    stroke={COLORS.onionBrown}
                    strokeWidth={3}
                    fill="url(#vaddiEarnedGrad)"
                    dot={{ fill: COLORS.onionBrown, r: 4, strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6, stroke: COLORS.onionBrown, strokeWidth: 2, fill: '#fff' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="vaddiPaid"
                    name="Vaddi Paid"
                    stroke={COLORS.amberGold}
                    strokeWidth={3}
                    fill="url(#vaddiPaidGrad)"
                    dot={{ fill: COLORS.amberGold, r: 4, strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6, stroke: COLORS.amberGold, strokeWidth: 2, fill: '#fff' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* ─── C. Active Balance Trend (AreaChart) ────────── */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="size-3 rounded-full" style={{ backgroundColor: COLORS.harvestGreen }} />
              Active Balance Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={financeActiveBalanceTrend}>
                  <defs>
                    <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.harvestGreen} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={COLORS.harvestGreen} stopOpacity={0} />
                    </linearGradient>
                  </defs>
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
                    tickFormatter={(v) => '₹' + (v / 100000).toFixed(1) + 'L'}
                  />
                  <Tooltip content={<EarthyTooltip valuePrefix="₹" />} />
                  <Area
                    type="monotone"
                    dataKey="balance"
                    name="Active Balance"
                    stroke={COLORS.harvestGreen}
                    strokeWidth={3}
                    fill="url(#balanceGrad)"
                    dot={{ fill: COLORS.harvestGreen, r: 5, strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 7, stroke: COLORS.harvestGreen, strokeWidth: 2, fill: '#fff' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* ─── D. Top Finance Parties (Horizontal BarChart) ── */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="size-3 rounded-full" style={{ backgroundColor: COLORS.saffron }} />
              Top Finance Parties
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topFinanceParties} layout="vertical" barSize={24}>
                  <defs>
                    <linearGradient id="partyGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={COLORS.onionBrown} stopOpacity={0.9} />
                      <stop offset="100%" stopColor={COLORS.amberGold} stopOpacity={0.8} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f5e6d3" />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: '#92400e' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => '₹' + (v / 1000).toFixed(0) + 'k'}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#3D2B1F' }}
                    axisLine={false}
                    tickLine={false}
                    width={130}
                  />
                  <Tooltip content={<EarthyTooltip valuePrefix="₹" />} />
                  <Bar
                    dataKey="amount"
                    name="Finance Amount"
                    radius={[0, 8, 8, 0]}
                  >
                    {topFinanceParties.map((_, index) => (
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
        {/* ─── Top 5 Finance Parties ─────────────────────── */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="size-3 rounded-full" style={{ backgroundColor: COLORS.saddleBrown }} />
              Top 5 Finance Parties
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-amber-100/60 hover:bg-transparent">
                  <TableHead className="w-10">Rank</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-center">Vaddi %</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topFinanceParties.map((p, i) => {
                  const partyDetail = financeParties.find((fp) => fp.name === p.name)
                  const isActive = partyDetail ? partyDetail.active !== false : true
                  return (
                    <TableRow
                      key={p.name}
                      className="cursor-pointer border-amber-50/40 transition-colors hover:bg-amber-50/40"
                    >
                      <TableCell>
                        <span
                          className="inline-flex size-7 items-center justify-center rounded-lg text-xs font-extrabold text-white shadow-sm"
                          style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                        >
                          {i + 1}
                        </span>
                      </TableCell>
                      <TableCell className="font-semibold text-foreground/90">{p.name}</TableCell>
                      <TableCell className="text-right font-bold tabular-nums text-foreground/80">
                        {formatINR(p.amount)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant="secondary"
                          className="border-amber-200/40 bg-amber-50 text-amber-800"
                        >
                          {p.vaddiPct}%
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        {isActive ? (
                          <Badge variant="secondary" className="border-emerald-200/40 bg-emerald-50 text-emerald-800">
                            Active
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="border-red-200/40 bg-red-50 text-red-700">
                            Settled
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* ─── Recent Withdrawals ─────────────────────────── */}
        <Card className="rounded-xl border border-amber-100/50 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="size-3 rounded-full" style={{ backgroundColor: '#DC2626' }} />
              Recent Withdrawals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-amber-100/60 hover:bg-transparent">
                  <TableHead>Date</TableHead>
                  <TableHead>Party</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-center">Type</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {financeAmountWithdrawals.map((w, i) => (
                  <TableRow
                    key={w.id}
                    className="cursor-pointer border-amber-50/40 transition-colors hover:bg-amber-50/40"
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Clock className="size-3.5 text-muted-foreground/50" />
                        <span className="text-sm tabular-nums text-foreground/80">
                          {new Date(w.withdrawalDate).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: '2-digit',
                          })}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold text-foreground/90">{w.partyName}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <ArrowDownRight className="size-3.5 text-red-500" />
                        <span className="font-bold tabular-nums text-red-600">
                          {formatINR(w.withdrawalAmount)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="secondary"
                        className={getPaymentBadge(w.paymentMode)}
                      >
                        {w.paymentMode}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {/* Summary row */}
            <div className="mt-3 flex items-center justify-between border-t border-amber-100/50 pt-3">
              <span className="text-xs font-medium text-muted-foreground">Total Withdrawn</span>
              <span className="text-sm font-bold tabular-nums text-red-600">
                {formatINR(financeAmountWithdrawals.reduce((sum, w) => sum + w.withdrawalAmount, 0))}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════
// KPI CARD — Premium with gradient border-left & hover
// ══════════════════════════════════════════════════════════
function KpiCard({ config }) {
  const Icon = config.icon

  return (
    <Card
      className="group cursor-pointer overflow-hidden rounded-xl border border-amber-100/50 bg-gradient-to-br from-white to-amber-50/30 shadow-sm transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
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
          {config.sublabel && (
            <p className="text-[10px] font-normal text-amber-700/50">
              {config.sublabel}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
