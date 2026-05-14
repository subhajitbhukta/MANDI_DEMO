'use client'

import dynamic from 'next/dynamic'
import { Suspense } from 'react'

const AppShell = dynamic(() => import('@/components/erp/app-shell'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-screen bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-[var(--onion)] flex items-center justify-center">
          <span className="text-2xl font-bold text-[var(--onion-foreground)]">MC</span>
        </div>
        <div className="text-center">
          <h1 className="text-lg font-semibold text-foreground">Mahalakshmi</h1>
          <p className="text-sm text-muted-foreground">Onion Commission System</p>
        </div>
        <div className="mt-4 w-8 h-8 border-2 border-[var(--onion)] border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  ),
})

export default function Home() {
  return (
    <Suspense>
      <AppShell />
    </Suspense>
  )
}
