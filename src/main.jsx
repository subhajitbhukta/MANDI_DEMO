import React, { Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/toaster'
import AppShell from '@/components/erp/app-shell'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <TooltipProvider delayDuration={300}>
      <Suspense fallback={<AppLoader />}>
        <AppShell />
      </Suspense>
    </TooltipProvider>
    <Toaster />
  </React.StrictMode>
)

function AppLoader() {
  return (
    <div className="flex items-center justify-center h-screen bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br from-[#C4652A] to-[#D4A03C]">
          <span className="text-white font-bold text-xl">MC</span>
        </div>
        <div className="mt-4 w-8 h-8 border-2 border-[#C4652A] border-t-transparent rounded-full animate-spin" />
        <div className="text-center">
          <h1 className="text-lg font-semibold text-foreground">Mahalakshmi</h1>
          <p className="text-sm text-muted-foreground">Onion Commission System</p>
        </div>
      </div>
    </div>
  )
}
