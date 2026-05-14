import React, { useState, Suspense, useCallback, useMemo, lazy } from 'react'
import {
  LayoutDashboard,
  Package,
  FileText,
  IndianRupee,
  Receipt,
  Warehouse,
  BarChart3,
  Bell,
  Settings,
  Search,
  Menu,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
  ChevronRight,
  Plus,
  FilePlus,
  ReceiptText,
  Users,
  ShoppingBag,
  Tag,
  CreditCard,
  Truck,
  Building2,
  PackageOpen,
  Loader2,
  Globe,
  Check,
  Landmark,
  HandCoins,
  Calculator,
  ArrowDownCircle,
  FileSpreadsheet,
  TrendingUp,
} from 'lucide-react'

import { useAppStore } from '@/lib/erp-store'
import { useTranslation, languageOptions } from '@/lib/i18n/use-translation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { useIsMobile } from '@/hooks/use-mobile'

// ─── Lazy-loaded page components ──────────────────────────────────────────────

const Login = lazy(() => import('./login'))
const Dashboard = lazy(() => import('./dashboard'))
const ConsignmentEntry = lazy(() => import('./consignment'))
const ChallanManagement = lazy(() => import('./challan'))
const SalesProceeding = lazy(() => import('./sales-proceeding'))
const Expenses = lazy(() => import('./expenses'))
const StockManagement = lazy(() => import('./stock'))
const Reports = lazy(() => import('./reports'))
const Masters = lazy(() => import('./masters'))
const Notifications = lazy(() => import('./notifications'))
const SettingsPage = lazy(() => import('./settings'))
// Finance Party Management Module
const FinancePartyMaster = lazy(() => import('./finance-party-master'))
const FinanceAmountEntry = lazy(() => import('./finance-amount-entry'))
const FinanceVaddi = lazy(() => import('./finance-vaddi'))
const FinanceWithdrawal = lazy(() => import('./finance-withdrawal'))
const FinanceStatement = lazy(() => import('./finance-statement'))
const FinanceDashboard = lazy(() => import('./finance-dashboard'))
const FinanceReports = lazy(() => import('./finance-reports'))

// ─── Loading / Skeleton components ────────────────────────────────────────────

function PageLoader() {
  const t = useTranslation()
  return (
    <div className="flex items-center justify-center h-full min-h-[400px]">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="size-8 animate-spin text-[#C4652A]" />
        <span className="text-sm text-muted-foreground">{t('common.loading')}</span>
      </div>
    </div>
  )
}

function LoginPageSkeleton() {
  const t = useTranslation()
  return (
    <div className="flex items-center justify-center h-screen bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br from-[#C4652A] to-[#D4A03C]">
          <span className="text-white font-bold text-xl">MC</span>
        </div>
        <Loader2 className="size-8 animate-spin text-[#C4652A]" />
        <p className="text-sm text-muted-foreground">{t('common.initializing')}</p>
      </div>
    </div>
  )
}

// ─── Page icon & label mapping ────────────────────────────────────────────────

const pageIcons = {
  dashboard: LayoutDashboard,
  consignment: Package,
  challan: FileText,
  'sales-proceeding': IndianRupee,
  expenses: Receipt,
  stock: Warehouse,
  reports: BarChart3,
  notifications: Bell,
  settings: Settings,
  'master-supplier': Users,
  'master-buyer': ShoppingBag,
  'master-grade': Tag,
  'master-expense': CreditCard,
  'master-vehicle': Truck,
  'master-godown': Building2,
  'print-challan': FileText,
  'print-proceeding': IndianRupee,
  'print-stock': Warehouse,
  'print-supplier-stmt': Users,
  'print-expense': Receipt,
  'print-daily': BarChart3,
  'finance-party': Landmark,
  'finance-amount': HandCoins,
  'finance-vaddi': Calculator,
  'finance-withdrawal': ArrowDownCircle,
  'finance-statement': FileSpreadsheet,
  'finance-dashboard': TrendingUp,
  'finance-reports': BarChart3,
}

const pageLabelKeys = {
  dashboard: 'nav.dashboard',
  consignment: 'nav.consignment',
  challan: 'nav.challan',
  'sales-proceeding': 'nav.salesProceeding',
  expenses: 'nav.expenses',
  stock: 'nav.stock',
  reports: 'nav.reports',
  notifications: 'nav.notifications',
  settings: 'nav.settings',
  'master-supplier': 'nav.supplier',
  'master-buyer': 'nav.buyer',
  'master-grade': 'nav.grade',
  'master-expense': 'nav.expense',
  'master-vehicle': 'nav.vehicle',
  'master-godown': 'nav.godown',
  'print-challan': 'nav.challan',
  'print-proceeding': 'nav.salesProceeding',
  'print-stock': 'nav.stock',
  'print-supplier-stmt': 'nav.supplier',
  'print-expense': 'nav.expenses',
  'print-daily': 'nav.reports',
  'finance-party': 'finance.partyMaster',
  'finance-amount': 'finance.amountEntry',
  'finance-vaddi': 'finance.vaddiManagement',
  'finance-withdrawal': 'finance.withdrawal',
  'finance-statement': 'finance.statement',
  'finance-dashboard': 'finance.dashboard',
  'finance-reports': 'finance.reports',
}

// ─── Navigation items ─────────────────────────────────────────────────────────

const mainNavItems = [
  { page: 'dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { page: 'consignment', labelKey: 'nav.consignment', icon: Package },
  { page: 'challan', labelKey: 'nav.challan', icon: FileText },
  { page: 'sales-proceeding', labelKey: 'nav.salesProceeding', icon: IndianRupee },
  { page: 'expenses', labelKey: 'nav.expenses', icon: Receipt },
  { page: 'stock', labelKey: 'nav.stock', icon: Warehouse },
  { page: 'reports', labelKey: 'nav.reports', icon: BarChart3 },
]

const financeNavItems = [
  { page: 'finance-dashboard', labelKey: 'finance.dashboard', icon: TrendingUp },
  { page: 'finance-party', labelKey: 'finance.partyMaster', icon: Landmark },
  { page: 'finance-amount', labelKey: 'finance.amountEntry', icon: HandCoins },
  { page: 'finance-vaddi', labelKey: 'finance.vaddiManagement', icon: Calculator },
  { page: 'finance-withdrawal', labelKey: 'finance.withdrawal', icon: ArrowDownCircle },
  { page: 'finance-statement', labelKey: 'finance.statement', icon: FileSpreadsheet },
  { page: 'finance-reports', labelKey: 'finance.reports', icon: BarChart3 },
]

const masterNavItems = [
  { page: 'master-supplier', labelKey: 'nav.supplier', icon: Users },
  { page: 'master-buyer', labelKey: 'nav.buyer', icon: ShoppingBag },
  { page: 'master-grade', labelKey: 'nav.grade', icon: Tag },
  { page: 'master-expense', labelKey: 'nav.expense', icon: CreditCard },
  { page: 'master-vehicle', labelKey: 'nav.vehicle', icon: Truck },
  { page: 'master-godown', labelKey: 'nav.godown', icon: Building2 },
]

const bottomNavItems = [
  { page: 'notifications', labelKey: 'nav.notifications', icon: Bell },
  { page: 'settings', labelKey: 'nav.settings', icon: Settings },
]

// ─── Placeholder page component ───────────────────────────────────────────────

function PlaceholderPage({  page  }) {
  const t = useTranslation()
  const Icon = pageIcons[page] || PackageOpen
  const labelKey = pageLabelKeys[page]
  const label = labelKey ? t(labelKey) : page

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-muted-foreground">
      <div className="rounded-2xl bg-gradient-to-br from-[#C4652A]/10 to-[#D4A03C]/10 p-8 mb-5">
        <Icon className="size-14 text-[#C4652A]/40" />
      </div>
      <h2 className="text-xl font-semibold text-foreground mb-1">{label}</h2>
      <p className="text-sm text-muted-foreground">{t('common.underDev')}</p>
    </div>
  )
}

// ─── Sidebar content (shared between desktop and mobile) ──────────────────────

function SidebarContent({  onNavClick  }) {
  const { currentPage, setCurrentPage, notificationCount } = useAppStore()
  const t = useTranslation()
  const [masterOpen, setMasterOpen] = useState(
    currentPage.startsWith('master-')
  )
  const [financeOpen, setFinanceOpen] = useState(
    currentPage.startsWith('finance-')
  )

  const isMasterActive = currentPage.startsWith('master-')
  const isFinanceActive = currentPage.startsWith('finance-')

  const handleNavClick = useCallback((page) => {
    setCurrentPage(page)
    onNavClick?.()
  }, [setCurrentPage, onNavClick])

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#2A1810] to-[#1A0F0A] text-white">
      {/* ── Logo Area ── */}
      <div className="px-5 pt-6 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-[#C4652A] to-[#D4A03C] shrink-0 shadow-lg shadow-[#C4652A]/25">
            <span className="text-white font-bold text-lg tracking-tight">MC</span>
          </div>
          <div className="min-w-0">
            <h1 className="font-semibold text-[15px] leading-tight text-white/95 truncate">
              {t('app.title')}
            </h1>
            <p className="text-[11px] leading-tight text-[#BFA88F]/70 truncate mt-0.5">
              {t('app.subtitle')}
            </p>
          </div>
        </div>
        {/* Subtle gradient divider */}
        <div className="mt-4 h-px bg-gradient-to-r from-transparent via-[#C4652A]/25 to-transparent" />
      </div>

      {/* ── Scrollable Nav Area ── */}
      <ScrollArea className="flex-1 px-3">
        <nav className="flex flex-col gap-0.5 pb-2" role="navigation" aria-label="Main navigation">
          {/* Main Navigation Items */}
          {mainNavItems.map((item) => {
            const isActive = currentPage === item.page
            const Icon = item.icon
            return (
              <button
                key={item.page}
                onClick={() => handleNavClick(item.page)}
                className={`flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-[14px] font-medium transition-all duration-200 cursor-pointer outline-none
                  ${
                    isActive
                      ? 'bg-[#C4652A]/20 text-[#D4A03C] border-l-[3px] border-[#C4652A] pl-[9px]'
                      : 'text-[#BFA88F] hover:bg-white/5 hover:text-white border-l-[3px] border-transparent pl-[9px]'
                  }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="size-5 shrink-0" />
                <span className="truncate">{t(item.labelKey)}</span>
              </button>
            )
          })}

          {/* ── Finance Party Management Collapsible Section ── */}
          <div className="mt-3 mb-1">
            <div className="h-px bg-gradient-to-r from-transparent via-[#C4652A]/20 to-transparent mx-2" />
          </div>

          <Collapsible open={financeOpen} onOpenChange={setFinanceOpen}>
            <CollapsibleTrigger asChild>
              <button
                className={`flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-[14px] font-medium transition-all duration-200 cursor-pointer outline-none
                  ${
                    isFinanceActive
                      ? 'bg-[#C4652A]/20 text-[#D4A03C] border-l-[3px] border-[#C4652A] pl-[9px]'
                      : 'text-[#BFA88F] hover:bg-white/5 hover:text-white border-l-[3px] border-transparent pl-[9px]'
                  }`}
                aria-expanded={financeOpen}
              >
                <Landmark className="size-5 shrink-0" />
                <span className="truncate flex-1 text-left">{t('finance.moduleTitle')}</span>
                {financeOpen ? (
                  <ChevronDown className="size-4 shrink-0 opacity-60" />
                ) : (
                  <ChevronRight className="size-4 shrink-0 opacity-60" />
                )}
              </button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col gap-0.5 ml-5 pl-4 border-l-2 border-[#C4652A]/30 mt-1 mb-1">
                {financeNavItems.map((item) => {
                  const isActive = currentPage === item.page
                  const Icon = item.icon
                  return (
                    <button
                      key={item.page}
                      onClick={() => handleNavClick(item.page)}
                      className={`flex items-center gap-2.5 w-full rounded-md px-3 py-2 text-[13px] font-medium transition-all duration-200 cursor-pointer outline-none
                        ${
                          isActive
                            ? 'bg-[#C4652A]/15 text-[#D4A03C]'
                            : 'text-[#BFA88F]/70 hover:bg-white/5 hover:text-white'
                        }`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <Icon className="size-3.5 shrink-0" />
                      <span className="truncate">{t(item.labelKey)}</span>
                    </button>
                  )
                })}
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* ── Master Data Collapsible Section ── */}
          <div className="mt-3 mb-1">
            <div className="h-px bg-gradient-to-r from-transparent via-[#C4652A]/20 to-transparent mx-2" />
          </div>

          <Collapsible open={masterOpen} onOpenChange={setMasterOpen}>
            <CollapsibleTrigger asChild>
              <button
                className={`flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-[14px] font-medium transition-all duration-200 cursor-pointer outline-none
                  ${
                    isMasterActive
                      ? 'bg-[#C4652A]/20 text-[#D4A03C] border-l-[3px] border-[#C4652A] pl-[9px]'
                      : 'text-[#BFA88F] hover:bg-white/5 hover:text-white border-l-[3px] border-transparent pl-[9px]'
                  }`}
                aria-expanded={masterOpen}
              >
                <Building2 className="size-5 shrink-0" />
                <span className="truncate flex-1 text-left">{t('nav.masterData')}</span>
                {masterOpen ? (
                  <ChevronDown className="size-4 shrink-0 opacity-60" />
                ) : (
                  <ChevronRight className="size-4 shrink-0 opacity-60" />
                )}
              </button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col gap-0.5 ml-5 pl-4 border-l-2 border-[#C4652A]/30 mt-1 mb-1">
                {masterNavItems.map((item) => {
                  const isActive = currentPage === item.page
                  const Icon = item.icon
                  return (
                    <button
                      key={item.page}
                      onClick={() => handleNavClick(item.page)}
                      className={`flex items-center gap-2.5 w-full rounded-md px-3 py-2 text-[13px] font-medium transition-all duration-200 cursor-pointer outline-none
                        ${
                          isActive
                            ? 'bg-[#C4652A]/15 text-[#D4A03C]'
                            : 'text-[#BFA88F]/70 hover:bg-white/5 hover:text-white'
                        }`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <Icon className="size-3.5 shrink-0" />
                      <span className="truncate">{t(item.labelKey)}</span>
                    </button>
                  )
                })}
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Separator */}
          <div className="mt-3 mb-1">
            <div className="h-px bg-gradient-to-r from-transparent via-[#C4652A]/20 to-transparent mx-2" />
          </div>

          {/* Bottom Navigation Items */}
          {bottomNavItems.map((item) => {
            const isActive = currentPage === item.page
            const Icon = item.icon
            return (
              <button
                key={item.page}
                onClick={() => handleNavClick(item.page)}
                className={`flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-[14px] font-medium transition-all duration-200 cursor-pointer outline-none
                  ${
                    isActive
                      ? 'bg-[#C4652A]/20 text-[#D4A03C] border-l-[3px] border-[#C4652A] pl-[9px]'
                      : 'text-[#BFA88F] hover:bg-white/5 hover:text-white border-l-[3px] border-transparent pl-[9px]'
                  }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="size-5 shrink-0" />
                <span className="truncate">{t(item.labelKey)}</span>
                {item.page === 'notifications' && notificationCount > 0 && (
                  <span className="ml-auto flex items-center justify-center h-5 min-w-[20px] px-1.5 text-[10px] font-semibold rounded-full bg-[#C4652A] text-white">
                    {notificationCount > 99 ? '99+' : notificationCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </ScrollArea>

      {/* ── Footer / Version ── */}
      <div className="px-5 py-3 border-t border-white/5">
        <p className="text-[10px] text-[#BFA88F]/30 leading-tight">
          v1.0.0 &middot; &copy; 2025 Mahalakshmi
        </p>
      </div>
    </div>
  )
}

// ─── Desktop Sidebar ──────────────────────────────────────────────────────────

function DesktopSidebar() {
  const { sidebarOpen } = useAppStore()

  return (
    <aside
      className={`hidden lg:flex flex-col shrink-0 transition-all duration-300 ease-in-out overflow-hidden ${
        sidebarOpen ? 'w-[260px]' : 'w-0'
      }`}
    >
      <SidebarContent />
    </aside>
  )
}

// ─── Mobile Sidebar ───────────────────────────────────────────────────────────

function MobileSidebar() {
  const { sidebarOpen, setSidebarOpen } = useAppStore()
  const isMobile = useIsMobile()

  if (!isMobile) return null

  return (
    <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <SheetContent side="left" className="w-[280px] p-0 border-0 bg-transparent shadow-xl">
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation Menu</SheetTitle>
        </SheetHeader>
        <SidebarContent onNavClick={() => setSidebarOpen(false)} />
      </SheetContent>
    </Sheet>
  )
}

// ─── Top Action Bar ───────────────────────────────────────────────────────────

function TopBar() {
  const {
    sidebarOpen,
    setSidebarOpen,
    darkMode,
    setDarkMode,
    searchQuery,
    setSearchQuery,
    notificationCount,
    setCurrentPage,
    currentUser,
    setIsLoggedIn,
    setCurrentUser,
    language,
    setLanguage,
  } = useAppStore()

  const t = useTranslation()

  const toggleSidebar = useCallback(() => setSidebarOpen(!sidebarOpen), [sidebarOpen, setSidebarOpen])

  const handleLogout = useCallback(() => {
    setIsLoggedIn(false)
    setCurrentUser(null)
    setCurrentPage('login')
  }, [setIsLoggedIn, setCurrentUser, setCurrentPage])

  const toggleDarkMode = useCallback(() => {
    setDarkMode(!darkMode)
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark')
    }
  }, [darkMode, setDarkMode])

  const userName = currentUser?.name ?? ''
  const initials = useMemo(() => {
    if (!userName) return 'U'
    return userName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }, [userName])

  const currentLangOption = languageOptions.find((l) => l.code === language) || languageOptions[0]

  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 sm:gap-3 border-b border-border/50 bg-white/80 dark:bg-[#1A0F0A]/80 backdrop-blur-lg px-3 sm:px-5 py-2.5">
      {/* Hamburger / Sidebar Toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="shrink-0 size-9 text-muted-foreground hover:text-foreground"
        onClick={toggleSidebar}
        aria-label="Toggle sidebar"
      >
        <Menu className="size-5" />
      </Button>

      {/* Global Search */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
        <Input
          type="search"
          placeholder={t('topbar.search')}
          className="pl-9 h-9 bg-muted/40 border-0 focus-visible:ring-[#C4652A]/30 focus-visible:bg-background shadow-none"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Quick Action Buttons */}
      <div className="hidden md:flex items-center gap-2">
        <Button
          size="sm"
          className="h-8 gap-1.5 rounded-full bg-gradient-to-r from-[#C4652A] to-[#D4A03C] hover:from-[#B55A25] hover:to-[#C49535] text-white shadow-sm shadow-[#C4652A]/20 border-0 font-medium"
          onClick={() => setCurrentPage('consignment')}
        >
          <Plus className="size-3.5" />
          {t('topbar.newConsignment')}
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="h-8 gap-1.5 rounded-full border-[#C4652A]/25 text-[#C4652A] hover:bg-[#C4652A]/10 hover:text-[#B55A25] font-medium"
          onClick={() => setCurrentPage('challan')}
        >
          <FilePlus className="size-3.5" />
          {t('topbar.createChallan')}
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="h-8 gap-1.5 rounded-full border-[#C4652A]/25 text-[#C4652A] hover:bg-[#C4652A]/10 hover:text-[#B55A25] font-medium"
          onClick={() => setCurrentPage('expenses')}
        >
          <ReceiptText className="size-3.5" />
          {t('topbar.addExpense')}
        </Button>
      </div>

      <div className="flex items-center gap-1 ml-auto shrink-0">
        {/* Language Selector */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 px-2 text-muted-foreground hover:text-foreground"
            >
              <Globe className="size-4" />
              <span className="hidden sm:inline text-xs font-medium">{currentLangOption.nativeLabel}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            {languageOptions.map((opt) => (
              <DropdownMenuItem
                key={opt.code}
                onClick={() => setLanguage(opt.code)}
                className="flex items-center gap-2 cursor-pointer"
              >
                <span className="text-base leading-none">{opt.flag}</span>
                <span className="flex-1 text-sm">{opt.nativeLabel}</span>
                <span className="text-xs text-muted-foreground">{opt.label}</span>
                {language === opt.code && (
                  <Check className="size-4 text-[#C4652A] ml-1" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Dark/Light Mode Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="size-9 text-muted-foreground hover:text-foreground"
          onClick={toggleDarkMode}
          aria-label={darkMode ? t('topbar.switchLight') : t('topbar.switchDark')}
        >
          {darkMode ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </Button>

        {/* Notification Bell */}
        <Button
          variant="ghost"
          size="icon"
          className="size-9 relative text-muted-foreground hover:text-foreground"
          onClick={() => setCurrentPage('notifications')}
          aria-label={`${notificationCount} ${t('topbar.notificationsLabel')}`}
        >
          <Bell className="size-4" />
          {notificationCount > 0 && (
            <span className="absolute top-1 right-1 flex items-center justify-center size-2 rounded-full bg-[#C4652A]">
              <span className="absolute size-full rounded-full bg-[#C4652A] animate-ping opacity-75" />
            </span>
          )}
        </Button>

        {/* User Avatar Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-2.5 h-9 px-2 ml-1 hover:bg-muted/50"
            >
              <Avatar className="size-7.5">
                <AvatarFallback className="text-[11px] font-semibold bg-gradient-to-br from-[#C4652A] to-[#D4A03C] text-white border-0">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:flex flex-col items-start text-left">
                <span className="text-[12px] font-medium leading-none text-foreground">
                  {currentUser?.name || 'User'}
                </span>
                <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
                  {currentUser?.role || 'Operator'}
                </span>
              </div>
              <ChevronDown className="size-3.5 text-muted-foreground hidden sm:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium">{currentUser?.name || 'User'}</p>
                <p className="text-xs text-muted-foreground">
                  {currentUser?.role || 'Operator'}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => setCurrentPage('settings')}>
                <Settings className="size-4 mr-2" />
                {t('topbar.settings')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setCurrentPage('notifications')}>
                <Bell className="size-4 mr-2" />
                {t('nav.notifications')}
                {notificationCount > 0 && (
                  <Badge className="ml-auto h-5 min-w-[20px] px-1.5 text-[10px] bg-[#C4652A] text-white border-0 hover:bg-[#C4652A]">
                    {notificationCount}
                  </Badge>
                )}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={handleLogout}>
              <LogOut className="size-4 mr-2" />
              {t('topbar.logout')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

// ─── Page Renderer ────────────────────────────────────────────────────────────

function PageRenderer() {
  const { currentPage } = useAppStore()

  if (currentPage === 'dashboard') {
    return (
      <Suspense fallback={<PageLoader />}>
        <Dashboard />
      </Suspense>
    )
  }

  if (currentPage === 'consignment') {
    return (
      <Suspense fallback={<PageLoader />}>
        <ConsignmentEntry />
      </Suspense>
    )
  }

  if (currentPage === 'challan') {
    return (
      <Suspense fallback={<PageLoader />}>
        <ChallanManagement />
      </Suspense>
    )
  }

  if (currentPage === 'sales-proceeding') {
    return (
      <Suspense fallback={<PageLoader />}>
        <SalesProceeding />
      </Suspense>
    )
  }

  if (currentPage === 'expenses') {
    return (
      <Suspense fallback={<PageLoader />}>
        <Expenses />
      </Suspense>
    )
  }

  if (currentPage === 'stock') {
    return (
      <Suspense fallback={<PageLoader />}>
        <StockManagement />
      </Suspense>
    )
  }

  if (currentPage === 'reports') {
    return (
      <Suspense fallback={<PageLoader />}>
        <Reports />
      </Suspense>
    )
  }

  if (currentPage === 'notifications') {
    return (
      <Suspense fallback={<PageLoader />}>
        <Notifications />
      </Suspense>
    )
  }

  if (currentPage === 'settings') {
    return (
      <Suspense fallback={<PageLoader />}>
        <SettingsPage />
      </Suspense>
    )
  }

  // Master pages
  if (currentPage.startsWith('master-')) {
    const masterType = currentPage.replace('master-', '')
    return (
      <Suspense fallback={<PageLoader />}>
        <Masters masterType={masterType} />
      </Suspense>
    )
  }

  // Finance Party Management pages
  if (currentPage === 'finance-party') {
    return (
      <Suspense fallback={<PageLoader />}>
        <FinancePartyMaster />
      </Suspense>
    )
  }
  if (currentPage === 'finance-amount') {
    return (
      <Suspense fallback={<PageLoader />}>
        <FinanceAmountEntry />
      </Suspense>
    )
  }
  if (currentPage === 'finance-vaddi') {
    return (
      <Suspense fallback={<PageLoader />}>
        <FinanceVaddi />
      </Suspense>
    )
  }
  if (currentPage === 'finance-withdrawal') {
    return (
      <Suspense fallback={<PageLoader />}>
        <FinanceWithdrawal />
      </Suspense>
    )
  }
  if (currentPage === 'finance-statement') {
    return (
      <Suspense fallback={<PageLoader />}>
        <FinanceStatement />
      </Suspense>
    )
  }
  if (currentPage === 'finance-dashboard') {
    return (
      <Suspense fallback={<PageLoader />}>
        <FinanceDashboard />
      </Suspense>
    )
  }
  if (currentPage === 'finance-reports') {
    return (
      <Suspense fallback={<PageLoader />}>
        <FinanceReports />
      </Suspense>
    )
  }

  return (
    <div className="animate-in fade-in-0 duration-200">
      <PlaceholderPage page={currentPage} />
    </div>
  )
}

// ─── Main App Shell ───────────────────────────────────────────────────────────

export default function AppShell() {
  const { isLoggedIn } = useAppStore()

  // If not logged in, show Login (separate from the shell layout)
  if (!isLoggedIn) {
    return (
      <Suspense fallback={<LoginPageSkeleton />}>
        <Login />
      </Suspense>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <DesktopSidebar />

      {/* Mobile Sidebar (Sheet overlay) */}
      <MobileSidebar />

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-auto p-4 sm:p-6">
          <PageRenderer />
        </main>
      </div>
    </div>
  )
}
