'use client'

import { useState, useMemo, useCallback } from 'react'
import {
  Bell,
  AlertTriangle,
  AlertOctagon,
  Info,
  Check,
  X,
  Clock,
  ExternalLink,
  Search,
  Package,
  Warehouse,
  Receipt,
  IndianRupee,
  TrendingDown,
  CircleAlert,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'

import { notifications as rawNotifications } from '@/lib/erp-data'
import { useAppStore } from '@/lib/erp-store'

// ── Enriched notification data ─────────────────────────────
const enrichedNotifications = [
  {
    id: 1,
    type: 'alert',
    category: 'unsold-consignments',
    title: 'Unsold Consignment Alert',
    message: 'CON-2026-004 from Balasaheb Khade has 24,600 kg of A Grade onions sitting unsold for 4 days in Cold Storage C. Current market rate ₹20/kg. Consider price adjustment or alternative buyer allocation to avoid spoilage risk.',
    time: '10 min ago',
    read: false,
    relatedEntity: { label: 'View Consignment', page: 'consignment' },
  },
  {
    id: 2,
    type: 'warning',
    category: 'low-inventory',
    title: 'Low Inventory — M Grade',
    message: 'M Grade stock has fallen below 4,000 kg threshold in Godown B. Current stock: 3,820 kg. Minimum required: 4,000 kg. Incoming consignment needed to maintain supply chain continuity.',
    time: '25 min ago',
    read: false,
    relatedEntity: { label: 'View Stock', page: 'stock' },
  },
  {
    id: 3,
    type: 'alert',
    category: 'pending-stock',
    title: 'Pending Stock — Partial Sale',
    message: 'CON-2026-001 from Ramesh Patil is only partially sold. 7,400 kg of A Grade and 880 kg of P Grade remain unsold after 1 day. Total pending value: ₹1,46,600. Expedite sales to prevent quality degradation.',
    time: '1 hr ago',
    read: false,
    relatedEntity: { label: 'View Consignment', page: 'consignment' },
  },
  {
    id: 4,
    type: 'warning',
    category: 'outstanding-balances',
    title: 'Outstanding Balance Overdue',
    message: 'Sai Krishi (BUY002) has an outstanding balance of ₹92,250 overdue by 7 days. Credit limit: ₹3,00,000. Repeated follow-ups pending. Immediate collection action recommended.',
    time: '2 hrs ago',
    read: false,
    relatedEntity: { label: 'View Sales', page: 'sales-proceeding' },
  },
  {
    id: 5,
    type: 'info',
    category: 'pending-stock',
    title: 'Challan Pending Delivery',
    message: 'CHL-2026-002 for Rajesh Traders is pending delivery. 80 packets of P Grade (3,520 kg) valued at ₹51,040 await dispatch from APMC Market, Vashi.',
    time: '3 hrs ago',
    read: true,
    relatedEntity: { label: 'View Challan', page: 'challan' },
  },
  {
    id: 6,
    type: 'alert',
    category: 'excess-expenses',
    title: 'Excess Transport Expense',
    message: 'Transport cost for CON-2026-004 (₹18,000) exceeds 7% of expected sale value. Transport cost is 3.66% of ₹4,92,000 — monitor for further escalation. Paid to Singh Roadways for long-distance transport.',
    time: '4 hrs ago',
    read: true,
    relatedEntity: { label: 'View Expenses', page: 'expenses' },
  },
  {
    id: 7,
    type: 'warning',
    category: 'damaged-stock',
    title: 'Damaged Stock Reported',
    message: '200 kg of A Grade damage reported in CON-2026-001 during transit from Nasik. Source weight: 12,500 kg, received: 12,300 kg. Weight loss: 200 kg (1.6%). Insurance claim filed under EXP-008.',
    time: '5 hrs ago',
    read: true,
    relatedEntity: { label: 'View Consignment', page: 'consignment' },
  },
  {
    id: 8,
    type: 'alert',
    category: 'unsold-consignments',
    title: 'Unsold P Grade Stock',
    message: 'CON-2026-002 from Suresh Deshmukh has 17,600 kg of P Grade unsold for 2 days in Godown B. Market rate ₹13/kg. Total unsold value: ₹2,28,800. Risk of price drop if not moved soon.',
    time: '6 hrs ago',
    read: false,
    relatedEntity: { label: 'View Consignment', page: 'consignment' },
  },
  {
    id: 9,
    type: 'warning',
    category: 'low-inventory',
    title: 'LA Grade Stock Critically Low',
    message: 'Local A Grade stock is at 1,250 kg — only 6.5% of total inventory. Below the minimum 2,000 kg safety threshold. No incoming LA Grade consignments scheduled.',
    time: '7 hrs ago',
    read: false,
    relatedEntity: { label: 'View Stock', page: 'stock' },
  },
  {
    id: 10,
    type: 'warning',
    category: 'outstanding-balances',
    title: 'Payment Delay — Rajesh Traders',
    message: 'Rajesh Traders (BUY001) has ₹51,040 pending for CHL-2026-002, overdue by 3 days. Credit utilization at 10.2% of ₹5,00,000 limit. First reminder sent.',
    time: '8 hrs ago',
    read: true,
    relatedEntity: { label: 'View Sales', page: 'sales-proceeding' },
  },
  {
    id: 11,
    type: 'alert',
    category: 'excess-expenses',
    title: 'High Unloading Cost',
    message: 'Unloading expense for CON-2026-002 is ₹4,000 for 400 packets — averaging ₹10/packet. This exceeds the normal ₹8/packet rate by 25%. Review hamal group billing.',
    time: '9 hrs ago',
    read: false,
    relatedEntity: { label: 'View Expenses', page: 'expenses' },
  },
  {
    id: 12,
    type: 'info',
    category: 'damaged-stock',
    title: 'Damage Rate Within Limits',
    message: 'Overall damage rate this week: 530 kg out of 76,200 kg received (0.70%). This is within the acceptable 1.5% threshold. I Grade shows highest damage at 0.83%.',
    time: '10 hrs ago',
    read: true,
    relatedEntity: { label: 'View Stock', page: 'stock' },
  },
]

// ── Type Config ────────────────────────────────────────────
const typeConfig = {
  alert: {
    icon: AlertTriangle,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-l-red-500',
    badgeVariant: 'destructive',
    label: 'Alert',
  },
  warning: {
    icon: AlertOctagon,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-l-amber-500',
    badgeVariant: 'outline',
    label: 'Warning',
  },
  info: {
    icon: Info,
    color: 'text-sky-600',
    bgColor: 'bg-sky-50',
    borderColor: 'border-l-sky-500',
    badgeVariant: 'secondary',
    label: 'Info',
  },
}

// ── Category Config ────────────────────────────────────────
const categoryConfig = {
  'pending-stock': { icon: Clock, label: 'Pending Stock', color: 'text-orange-600' },
  'unsold-consignments': { icon: Package, label: 'Unsold Consignments', color: 'text-red-600' },
  'excess-expenses': { icon: Receipt, label: 'Excess Expenses', color: 'text-amber-700' },
  'outstanding-balances': { icon: IndianRupee, label: 'Outstanding Balances', color: 'text-orange-700' },
  'low-inventory': { icon: Warehouse, label: 'Low Inventory', color: 'text-amber-600' },
  'damaged-stock': { icon: CircleAlert, label: 'Damaged Stock', color: 'text-red-700' },
}

// ── Main Component ─────────────────────────────────────────
export default function Notifications() {
  const { setCurrentPage, notificationCount, setNotificationCount } = useAppStore()
  const [notifications, setNotifications] = useState(enrichedNotifications)
  const [selectedId, setSelectedId] = useState(null)
  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  // ── Derived counts ───────────────────────────────────────
  const counts = useMemo(() => {
    const c = { all: 0, pending: 0, alerts: 0, warnings: 0, info: 0 }
    notifications.forEach((n) => {
      c.all++
      if (!n.read) c.pending++
      if (n.type === 'alert') c.alerts++
      if (n.type === 'warning') c.warnings++
      if (n.type === 'info') c.info++
    })
    return c
  }, [notifications])

  // ── Filtered list ────────────────────────────────────────
  const filtered = useMemo(() => {
    let list = notifications
    // Tab filter
    if (activeTab === 'pending') list = list.filter((n) => !n.read)
    else if (activeTab === 'alerts') list = list.filter((n) => n.type === 'alert')
    else if (activeTab === 'warnings') list = list.filter((n) => n.type === 'warning')
    else if (activeTab === 'info') list = list.filter((n) => n.type === 'info')
    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.message.toLowerCase().includes(q)
      )
    }
    return list
  }, [notifications, activeTab, searchQuery])

  // ── Selected notification ────────────────────────────────
  const selected = useMemo(
    () => notifications.find((n) => n.id === selectedId) ?? null,
    [notifications, selectedId]
  )

  // ── Actions ──────────────────────────────────────────────
  const markAsRead = useCallback(
    (id) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      )
      const unreadCount = notifications.filter((n) => !n.read && n.id !== id).length
      setNotificationCount(unreadCount)
    },
    [notifications, setNotificationCount]
  )

  const dismiss = useCallback(
    (id) => {
      setNotifications((prev) => prev.filter((n) => n.id !== id))
      if (selectedId === id) setSelectedId(null)
      const unreadCount = notifications.filter((n) => !n.read && n.id !== id).length
      setNotificationCount(unreadCount)
    },
    [notifications, selectedId, setNotificationCount]
  )

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setNotificationCount(0)
  }, [setNotificationCount])

  // ── Tab counter badge ────────────────────────────────────
  const tabBadge = (count) =>
    count > 0 ? (
      <span className="ml-1.5 inline-flex size-5 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold text-primary">
        {count}
      </span>
    ) : null

  return (
    <div className="space-y-4">
      {/* ── Header ──────────────────────────────────────── */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Notifications &amp; Alerts
          </h1>
          <p className="text-sm text-muted-foreground">
            M/s Mahalakshmi Onion Commission &mdash; Urgent items requiring attention
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5 text-xs">
            <Bell className="size-3.5" />
            {counts.pending} unread
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={markAllAsRead}
            disabled={counts.pending === 0}
            className="gap-1.5"
          >
            <Check className="size-3.5" />
            Mark All Read
          </Button>
        </div>
      </div>

      {/* ── Two-column layout ───────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5 lg:divide-x lg:divide-border">
        {/* ── LEFT: Notification List (60%) ─────────────── */}
        <div className="lg:col-span-3">
          <Card className="h-full">
            <CardHeader className="pb-3">
              {/* ── Tabs ─────────────────────────────────── */}
              <Tabs
                value={activeTab}
                onValueChange={(v) => setActiveTab(v)}
              >
                <TabsList className="h-9 w-full justify-start gap-0.5 bg-transparent p-0">
                  <TabsTrigger
                    value="all"
                    className="data-[state=active]:bg-amber-100 data-[state=active]:text-amber-800 h-8 rounded-md px-3 text-xs"
                  >
                    All{tabBadge(counts.all)}
                  </TabsTrigger>
                  <TabsTrigger
                    value="pending"
                    className="data-[state=active]:bg-red-100 data-[state=active]:text-red-700 h-8 rounded-md px-3 text-xs"
                  >
                    Pending{tabBadge(counts.pending)}
                  </TabsTrigger>
                  <TabsTrigger
                    value="alerts"
                    className="data-[state=active]:bg-red-100 data-[state=active]:text-red-700 h-8 rounded-md px-3 text-xs"
                  >
                    Alerts{tabBadge(counts.alerts)}
                  </TabsTrigger>
                  <TabsTrigger
                    value="warnings"
                    className="data-[state=active]:bg-amber-100 data-[state=active]:text-amber-700 h-8 rounded-md px-3 text-xs"
                  >
                    Warnings{tabBadge(counts.warnings)}
                  </TabsTrigger>
                  <TabsTrigger
                    value="info"
                    className="data-[state=active]:bg-sky-100 data-[state=active]:text-sky-700 h-8 rounded-md px-3 text-xs"
                  >
                    Info{tabBadge(counts.info)}
                  </TabsTrigger>
                </TabsList>

                {/* We use TabsContent only for structural compatibility;
                    actual filtering is handled by the `filtered` useMemo */}
                {(['all', 'pending', 'alerts', 'warnings', 'info']).map((tab) => (
                  <TabsContent key={tab} value={tab} className="mt-0" />
                ))}
              </Tabs>

              {/* ── Search ───────────────────────────────── */}
              <div className="relative mt-2">
                <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search notifications..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 pl-9 text-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            </CardHeader>

            <Separator />

            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-340px)] min-h-[400px]">
                {filtered.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                    <Bell className="mb-3 size-10 opacity-30" />
                    <p className="text-sm font-medium">No notifications found</p>
                    <p className="text-xs">
                      {searchQuery ? 'Try a different search term' : 'All caught up!'}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {filtered.map((notification) => (
                      <NotificationListItem
                        key={notification.id}
                        notification={notification}
                        isSelected={notification.id === selectedId}
                        onSelect={() => setSelectedId(notification.id)}
                        onMarkRead={markAsRead}
                        onDismiss={dismiss}
                      />
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* ── RIGHT: Notification Detail (40%) ──────────── */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            {selected ? (
              <NotificationDetail
                notification={selected}
                onMarkRead={markAsRead}
                onDismiss={dismiss}
                onNavigate={setCurrentPage}
              />
            ) : (
              <div className="flex h-full min-h-[400px] flex-col items-center justify-center py-16 text-muted-foreground">
                <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-muted/50">
                  <Bell className="size-8 opacity-40" />
                </div>
                <p className="text-sm font-medium">Select a notification</p>
                <p className="text-xs">Click on any item to view details</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

// ── Notification List Item ─────────────────────────────────
function NotificationListItem({
  notification,
  isSelected,
  onSelect,
  onMarkRead,
  onDismiss,
}) {
  const config = typeConfig[notification.type]
  const Icon = config.icon
  const catConfig = categoryConfig[notification.category]

  return (
    <div
      onClick={onSelect}
      className={`group relative cursor-pointer px-4 py-3 transition-colors hover:bg-muted/50 ${
        isSelected ? 'bg-amber-50/60' : ''
      } ${!notification.read ? config.bgColor : ''}`}
    >
      {/* Unread indicator dot */}
      {!notification.read && (
        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 size-2 rounded-full bg-primary" />
      )}

      <div className="flex items-start gap-3 pl-3">
        {/* Type icon */}
        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${config.bgColor}`}
        >
          <Icon className={`size-4.5 ${config.color}`} />
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p
              className={`text-sm leading-snug ${
                !notification.read ? 'font-semibold text-foreground' : 'font-medium text-foreground/80'
              }`}
            >
              {notification.title}
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDismiss(notification.id)
              }}
              className="shrink-0 rounded p-0.5 opacity-0 transition-opacity hover:bg-muted group-hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="size-3.5 text-muted-foreground" />
            </button>
          </div>

          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {notification.message}
          </p>

          <div className="mt-1.5 flex items-center gap-2">
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock className="size-3" />
              {notification.time}
            </span>
            <span className={`flex items-center gap-0.5 text-[11px] ${catConfig.color}`}>
              <catConfig.icon className="size-3" />
              {catConfig.label}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Notification Detail Panel ──────────────────────────────
function NotificationDetail({
  notification,
  onMarkRead,
  onDismiss,
  onNavigate,
}) {
  const config = typeConfig[notification.type]
  const Icon = config.icon
  const catConfig = categoryConfig[notification.category]
  const CatIcon = catConfig.icon

  return (
    <ScrollArea className="h-[calc(100vh-280px)] min-h-[400px]">
      <div className="p-6">
        {/* ── Type icon + Title ───────────────────────── */}
        <div className="flex items-start gap-3">
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${config.bgColor}`}
          >
            <Icon className={`size-5 ${config.color}`} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold leading-snug text-foreground">
              {notification.title}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <Badge variant={config.badgeVariant} className="gap-1 text-[11px]">
                <Icon className="size-3" />
                {config.label}
              </Badge>
              <Badge variant="outline" className={`gap-1 text-[11px] ${catConfig.color}`}>
                <CatIcon className="size-3" />
                {catConfig.label}
              </Badge>
              {!notification.read && (
                <Badge className="gap-1 bg-primary/15 text-[11px] text-primary hover:bg-primary/20">
                  <span className="size-1.5 rounded-full bg-primary" />
                  Unread
                </Badge>
              )}
            </div>
          </div>
        </div>

        <Separator className="my-4" />

        {/* ── Message ─────────────────────────────────── */}
        <div className="rounded-lg border bg-muted/30 p-4">
          <p className="text-sm leading-relaxed text-foreground">
            {notification.message}
          </p>
        </div>

        {/* ── Metadata ────────────────────────────────── */}
        <div className="mt-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="size-4 shrink-0" />
            <span>Received {notification.time}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span
              className={`inline-flex size-2 shrink-0 rounded-full ${
                notification.read ? 'bg-green-500' : 'bg-amber-500'
              }`}
            />
            <span>{notification.read ? 'Read' : 'Unread'}</span>
          </div>
        </div>

        <Separator className="my-4" />

        {/* ── Related Entity Link ─────────────────────── */}
        <div className="rounded-lg border border-dashed p-3">
          <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Related
          </p>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => onNavigate(notification.relatedEntity.page)}
          >
            <ExternalLink className="size-3.5" />
            {notification.relatedEntity.label}
          </Button>
        </div>

        <Separator className="my-4" />

        {/* ── Action Buttons ──────────────────────────── */}
        <div className="flex flex-wrap gap-2">
          {!notification.read && (
            <Button
              size="sm"
              className="gap-1.5 bg-amber-700 hover:bg-amber-800"
              onClick={() => onMarkRead(notification.id)}
            >
              <Check className="size-3.5" />
              Mark as Read
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={() => onDismiss(notification.id)}
          >
            <X className="size-3.5" />
            Dismiss
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="gap-1.5"
            onClick={() => onNavigate(notification.relatedEntity.page)}
          >
            <ExternalLink className="size-3.5" />
            Take Action
          </Button>
        </div>

        {/* ── Urgency callout ─────────────────────────── */}
        {notification.type === 'alert' && !notification.read && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-600" />
            <div>
              <p className="text-xs font-semibold text-red-700">Requires Immediate Attention</p>
              <p className="text-[11px] text-red-600">
                This alert may impact business operations. Please take action at the earliest.
              </p>
            </div>
          </div>
        )}
        {notification.type === 'warning' && !notification.read && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <AlertOctagon className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <div>
              <p className="text-xs font-semibold text-amber-700">Action Recommended</p>
              <p className="text-[11px] text-amber-600">
                This warning could escalate if not addressed promptly.
              </p>
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}
