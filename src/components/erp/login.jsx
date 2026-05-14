'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAppStore } from '@/lib/erp-store'
import { Shield, Lock, User, Sprout, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const { setIsLoggedIn, setCurrentUser, setCurrentPage } = useAppStore()

  const handleLogin = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 1200))
    setIsLoggedIn(true)
    setCurrentUser({
      name: username || 'Admin',
      role: role || 'admin',
    })
    setCurrentPage('dashboard')
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* ===== LEFT DECORATIVE PANEL ===== */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-gradient-to-br from-[#3D2B1F] via-[#8B4513] to-[#C4652A] items-center justify-center">
        {/* Subtle mandi/agricultural SVG pattern overlay */}
        <div className="absolute inset-0 opacity-[0.07]">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="mandi-pattern" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
                {/* Diamond grid */}
                <path d="M40 0 L80 40 L40 80 L0 40 Z" fill="none" stroke="white" strokeWidth="0.8" />
                <circle cx="40" cy="40" r="3" fill="white" />
                {/* Small leaf accents */}
                <path d="M10 10 Q15 5 20 10 Q15 15 10 10Z" fill="white" opacity="0.6" />
                <path d="M60 60 Q65 55 70 60 Q65 65 60 60Z" fill="white" opacity="0.6" />
                <path d="M60 10 Q65 5 70 10 Q65 15 60 10Z" fill="white" opacity="0.4" />
                <path d="M10 60 Q15 55 20 60 Q15 65 10 60Z" fill="white" opacity="0.4" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#mandi-pattern)" />
          </svg>
        </div>

        {/* Radial glow from center */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(196,101,42,0.15)_0%,transparent_70%)]" />

        {/* Animated floating circles for depth */}
        <div className="absolute top-[8%] left-[10%] w-44 h-44 rounded-full bg-[#C4652A]/20 blur-[60px] animate-[float_8s_ease-in-out_infinite]" />
        <div className="absolute bottom-[15%] right-[12%] w-52 h-52 rounded-full bg-[#DAA520]/15 blur-[70px] animate-[float_10s_ease-in-out_infinite_1s]" />
        <div className="absolute top-[45%] left-[5%] w-32 h-32 rounded-full bg-[#8B4513]/25 blur-[50px] animate-[float_7s_ease-in-out_infinite_2s]" />
        <div className="absolute top-[20%] right-[20%] w-28 h-28 rounded-full bg-[#DAA520]/10 blur-[40px] animate-[float_9s_ease-in-out_infinite_3s]" />
        <div className="absolute bottom-[35%] left-[25%] w-36 h-36 rounded-full bg-[#C4652A]/10 blur-[55px] animate-[float_11s_ease-in-out_infinite_0.5s]" />

        {/* Main Content */}
        <div className="relative z-10 flex flex-col items-center text-center px-16 max-w-lg">
          {/* Custom SVG Onion Icon */}
          <div className="mb-10 relative">
            {/* Outer glow ring */}
            <div className="absolute -inset-6 rounded-full bg-gradient-to-tr from-[#DAA520]/20 via-transparent to-[#C4652A]/20 blur-xl" />
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg
                width="140"
                height="140"
                viewBox="0 0 200 200"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="drop-shadow-2xl"
              >
                {/* Onion outer shadow/glow */}
                <ellipse cx="100" cy="116" rx="62" ry="64" fill="url(#onion-shadow)" opacity="0.3" />

                {/* Onion body - outer layer */}
                <ellipse cx="100" cy="112" rx="56" ry="60" fill="url(#onion-outer)" />
                {/* Onion body - mid layer */}
                <ellipse cx="100" cy="112" rx="44" ry="48" fill="url(#onion-mid)" />
                {/* Onion body - inner layer */}
                <ellipse cx="100" cy="112" rx="30" ry="34" fill="url(#onion-inner)" />
                {/* Onion body - core highlight */}
                <ellipse cx="95" cy="105" rx="14" ry="18" fill="url(#onion-highlight)" opacity="0.5" />

                {/* Sheen/reflection lines */}
                <path d="M72 80 Q78 100 76 130" stroke="rgba(255,255,255,0.15)" strokeWidth="2" fill="none" />
                <path d="M82 75 Q85 95 83 125" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" fill="none" />

                {/* Root stem at bottom */}
                <path d="M90 170 C88 176 86 182 84 186" stroke="#8B6914" strokeWidth="2" strokeLinecap="round" fill="none" />
                <path d="M96 172 C95 178 94 184 93 188" stroke="#8B6914" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                <path d="M104 172 C105 178 106 184 107 188" stroke="#8B6914" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                <path d="M110 170 C112 176 114 182 116 186" stroke="#8B6914" strokeWidth="2" strokeLinecap="round" fill="none" />

                {/* Sprout leaves at top */}
                <path d="M100 52 C98 38 88 24 78 16" stroke="#4A7C3F" strokeWidth="4" strokeLinecap="round" fill="none" />
                <path d="M78 16 C82 20 84 26 80 22" fill="#5A8C4F" />
                <path d="M100 52 C102 36 112 20 124 12" stroke="#3D6B33" strokeWidth="4" strokeLinecap="round" fill="none" />
                <path d="M124 12 C120 16 118 22 122 18" fill="#4A7C3F" />
                <path d="M100 52 C100 34 100 18 100 6" stroke="#5A8C4F" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                <path d="M100 6 C96 10 95 16 97 12" fill="#5A8C4F" />

                {/* Small leaf accent on sprout */}
                <path d="M92 42 C88 38 82 40 86 36 C90 32 94 38 92 42Z" fill="#5A8C4F" opacity="0.7" />
                <path d="M108 40 C112 36 118 38 114 34 C110 30 106 36 108 40Z" fill="#4A7C3F" opacity="0.7" />

                {/* Gradient definitions */}
                <defs>
                  <radialGradient id="onion-shadow" cx="0.5" cy="0.6" r="0.5">
                    <stop offset="0%" stopColor="#2A1810" />
                    <stop offset="100%" stopColor="transparent" />
                  </radialGradient>
                  <radialGradient id="onion-outer" cx="0.4" cy="0.35" r="0.65">
                    <stop offset="0%" stopColor="#E8A849" />
                    <stop offset="45%" stopColor="#C47A2A" />
                    <stop offset="100%" stopColor="#8B4513" />
                  </radialGradient>
                  <radialGradient id="onion-mid" cx="0.4" cy="0.35" r="0.6">
                    <stop offset="0%" stopColor="#F0C060" />
                    <stop offset="50%" stopColor="#D4923A" />
                    <stop offset="100%" stopColor="#A0601E" />
                  </radialGradient>
                  <radialGradient id="onion-inner" cx="0.4" cy="0.35" r="0.55">
                    <stop offset="0%" stopColor="#F8D878" />
                    <stop offset="50%" stopColor="#E0A840" />
                    <stop offset="100%" stopColor="#B87828" />
                  </radialGradient>
                  <radialGradient id="onion-highlight" cx="0.3" cy="0.3" r="0.4">
                    <stop offset="0%" stopColor="#FFF5D0" />
                    <stop offset="100%" stopColor="transparent" />
                  </radialGradient>
                </defs>
              </svg>
            </div>
            {/* Subtle pulsing ring */}
            <div className="absolute inset-0 w-40 h-40 rounded-full border border-[#DAA520]/15 animate-[pulse-ring_4s_ease-in-out_infinite]" />
          </div>

          {/* Company Name */}
          <h1 className="text-[2rem] font-bold text-[#FFF5D0] mb-3 tracking-wide leading-tight drop-shadow-lg">
            M/s Mahalakshmi Company
          </h1>

          {/* System Name */}
          <p className="text-base text-[#DAA520]/90 font-semibold mb-5 tracking-wider uppercase">
            Mahalakshmi Onion Commission System
          </p>

          {/* Decorative divider */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#DAA520]/60 to-[#DAA520]/60" />
            <Sprout className="w-5 h-5 text-[#DAA520]" />
            <div className="w-16 h-px bg-gradient-to-l from-transparent via-[#DAA520]/60 to-[#DAA520]/60" />
          </div>

          {/* Tagline */}
          <p className="text-[#FFF5D0]/60 text-sm max-w-xs leading-relaxed">
            Trusted onion commission agency serving the APMC mandi with integrity and efficiency since generations
          </p>

          {/* Glassmorphism stat badges */}
          <div className="mt-12 grid grid-cols-4 gap-3 w-full">
            {[
              { label: 'Consignments', icon: '📦' },
              { label: 'Challans', icon: '📋' },
              { label: 'Stock', icon: '🏪' },
              { label: 'Accounts', icon: '💰' },
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col items-center gap-1.5 py-4 px-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-lg shadow-black/10 transition-all duration-300 hover:bg-white/15 hover:scale-[1.03] hover:shadow-xl cursor-default"
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-[11px] font-semibold text-[#FFF5D0]/90 tracking-wide uppercase">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom decorative line */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#DAA520] via-[#C4652A] to-[#DAA520]" />
      </div>

      {/* ===== RIGHT LOGIN FORM PANEL ===== */}
      <div className="flex-1 flex items-center justify-center bg-white relative p-6 sm:p-8 lg:p-12">
        {/* Very subtle texture overlay */}
        <div className="absolute inset-0 opacity-[0.015]">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="form-texture" x="0" y="0" width="4" height="4" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="0.5" fill="#8B4513" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#form-texture)" />
          </svg>
        </div>

        <div className="relative z-10 w-full max-w-[420px]">
          {/* Mobile-only compact branding header */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8B4513] to-[#C4652A] shadow-lg shadow-[#8B4513]/20 mb-4">
              <span className="text-white font-bold text-lg">MC</span>
            </div>
            <h1 className="text-xl font-bold text-[#3D2B1F]">M/s Mahalakshmi Company</h1>
            <p className="text-sm text-[#8B4513]/70 mt-1">Onion Commission System</p>
          </div>

          {/* "MC" Logo badge - desktop */}
          <div className="hidden lg:flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#8B4513] to-[#C4652A] flex items-center justify-center shadow-lg shadow-[#8B4513]/20">
              <span className="text-white font-bold text-base">MC</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#3D2B1F]">Mahalakshmi</p>
              <p className="text-xs text-[#8B4513]/60">Commission System</p>
            </div>
          </div>

          {/* Welcome text */}
          <div className="mb-8">
            <h2 className="text-[1.75rem] font-bold text-[#3D2B1F] leading-tight">
              Welcome Back
            </h2>
            <p className="text-[#8B4513]/60 mt-1.5 text-sm">
              Sign in to your commission system
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Username Field */}
            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-semibold text-[#3D2B1F]">
                Username
              </Label>
              <div className="relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10 transition-colors duration-200 group-focus-within:text-[#8B4513] text-[#8B4513]/40">
                  <User className="h-[18px] w-[18px]" />
                </div>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-11 h-12 bg-[#FAF7F2] border-[#E8DDD0] text-[#3D2B1F] placeholder:text-[#8B4513]/35 rounded-xl transition-all duration-200 focus:bg-white focus:border-[#8B4513] focus:ring-2 focus:ring-[#8B4513]/15 focus:shadow-md focus:shadow-[#8B4513]/5 text-sm"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-semibold text-[#3D2B1F]">
                Password
              </Label>
              <div className="relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10 transition-colors duration-200 group-focus-within:text-[#8B4513] text-[#8B4513]/40">
                  <Lock className="h-[18px] w-[18px]" />
                </div>
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-11 pr-11 h-12 bg-[#FAF7F2] border-[#E8DDD0] text-[#3D2B1F] placeholder:text-[#8B4513]/35 rounded-xl transition-all duration-200 focus:bg-white focus:border-[#8B4513] focus:ring-2 focus:ring-[#8B4513]/15 focus:shadow-md focus:shadow-[#8B4513]/5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 z-10 text-[#8B4513]/40 hover:text-[#8B4513] transition-colors duration-200"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-[18px] w-[18px]" />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" />
                  )}
                </button>
              </div>
            </div>

            {/* Role Select */}
            <div className="space-y-2">
              <Label htmlFor="role" className="text-sm font-semibold text-[#3D2B1F]">
                Role
              </Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="w-full h-12 bg-[#FAF7F2] border-[#E8DDD0] text-[#3D2B1F] rounded-xl transition-all duration-200 focus:bg-white focus:border-[#8B4513] focus:ring-2 focus:ring-[#8B4513]/15 focus:shadow-md focus:shadow-[#8B4513]/5 text-sm [&>svg]:text-[#8B4513]/40">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-[#E8DDD0] bg-white shadow-xl">
                  <SelectItem value="admin" className="text-sm text-[#3D2B1F] focus:bg-[#FAF7F2] focus:text-[#8B4513]">Admin</SelectItem>
                  <SelectItem value="staff" className="text-sm text-[#3D2B1F] focus:bg-[#FAF7F2] focus:text-[#8B4513]">Staff</SelectItem>
                  <SelectItem value="accountant" className="text-sm text-[#3D2B1F] focus:bg-[#FAF7F2] focus:text-[#8B4513]">Accountant</SelectItem>
                  <SelectItem value="godown-manager" className="text-sm text-[#3D2B1F] focus:bg-[#FAF7F2] focus:text-[#8B4513]">Godown Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Forgot Password Link */}
            <div className="flex justify-end">
              <button
                type="button"
                className="text-xs font-medium text-[#8B4513]/60 hover:text-[#8B4513] transition-colors duration-200 underline-offset-4 hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            {/* Sign In Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 bg-gradient-to-r from-[#8B4513] to-[#C4652A] hover:from-[#7A3D11] hover:to-[#B35A24] text-white font-semibold text-[15px] rounded-xl transition-all duration-300 shadow-lg shadow-[#8B4513]/25 hover:shadow-xl hover:shadow-[#8B4513]/30 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-80 disabled:hover:scale-100 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center gap-2.5">
                  <svg
                    className="animate-spin h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Shield className="h-[18px] w-[18px]" />
                  Sign In
                </span>
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="mt-8 pt-6 border-t border-[#E8DDD0]/60">
            {/* Trust badges */}
            <div className="flex items-center justify-center gap-8">
              <span className="flex items-center gap-2 text-xs text-[#8B4513]/50 font-medium">
                <span className="flex items-center justify-center w-6 h-6 rounded-md bg-[#8B4513]/8">
                  <Lock className="h-3.5 w-3.5 text-[#8B4513]/40" />
                </span>
                Secure Login
              </span>
              <span className="flex items-center gap-2 text-xs text-[#8B4513]/50 font-medium">
                <span className="flex items-center justify-center w-6 h-6 rounded-md bg-[#8B4513]/8">
                  <Sprout className="h-3.5 w-3.5 text-[#8B4513]/40" />
                </span>
                Made for Mandi
              </span>
            </div>

            {/* Version */}
            <p className="text-center text-[10px] text-[#8B4513]/30 mt-4 font-medium tracking-wide uppercase">
              APMC Mandi Management System &middot; v2.0
            </p>
          </div>
        </div>
      </div>

      {/* Global keyframe animations */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-20px) translateX(10px); }
          50% { transform: translateY(-10px) translateX(-10px); }
          75% { transform: translateY(-25px) translateX(5px); }
        }
        @keyframes pulse-ring {
          0%, 100% { transform: scale(1); opacity: 0.15; }
          50% { transform: scale(1.08); opacity: 0.05; }
        }
      `}</style>
    </div>
  )
}
