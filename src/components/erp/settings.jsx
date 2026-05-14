'use client'

import React, { useState } from 'react'
import { useAppStore } from '@/lib/erp-store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Palette,
  Shield,
  Save,
  Moon,
  Sun,
  Monitor,
  Printer,
  Database,
  Globe,
} from 'lucide-react'

export default function Settings() {
  const { currentUser, darkMode, setDarkMode } = useAppStore()
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark')
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <SettingsIcon className="size-6 text-[var(--onion)]" />
          Settings
        </h1>
        <p className="text-muted-foreground mt-1">Manage system preferences, user profile, and application settings</p>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="general" className="gap-1.5"><Globe className="size-3.5" /> General</TabsTrigger>
          <TabsTrigger value="appearance" className="gap-1.5"><Palette className="size-3.5" /> Appearance</TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5"><Bell className="size-3.5" /> Alerts</TabsTrigger>
          <TabsTrigger value="printing" className="gap-1.5"><Printer className="size-3.5" /> Printing</TabsTrigger>
          <TabsTrigger value="users" className="gap-1.5"><Shield className="size-3.5" /> Users</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Business Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Company Name</Label>
                  <Input defaultValue="M/s Mahalakshmi Company" />
                </div>
                <div className="space-y-2">
                  <Label>Business Type</Label>
                  <Input defaultValue="Onion Commission Agent" readOnly className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input defaultValue="+91 98765 43210" />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input defaultValue="mahalakshmi@mandi.com" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Address</Label>
                  <Input defaultValue="APMC Market Yard, Block 3, Vashi, Navi Mumbai - 400703" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Default Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Default Commission %</Label>
                  <Input type="number" defaultValue="5" />
                </div>
                <div className="space-y-2">
                  <Label>Default Godown</Label>
                  <Input defaultValue="Main Godown A" />
                </div>
                <div className="space-y-2">
                  <Label>Weight Unit</Label>
                  <Input defaultValue="Kilograms (kg)" readOnly className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Input defaultValue="Indian Rupee (₹)" readOnly className="bg-muted" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <div>
                  <p className="text-sm font-medium">Auto-generate Consignment No</p>
                  <p className="text-xs text-muted-foreground">Automatically generate consignment numbers in sequence</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Auto-generate Challan No</p>
                  <p className="text-xs text-muted-foreground">Automatically generate challan numbers in sequence</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Settings */}
        <TabsContent value="appearance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Theme</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <button
                  onClick={() => { if (darkMode) toggleDarkMode() }}
                  className={`p-4 rounded-lg border-2 text-center transition-all ${!darkMode ? 'border-[var(--onion)] bg-[var(--onion)]/5' : 'border-border hover:border-muted-foreground'}`}
                >
                  <Sun className="size-8 mx-auto mb-2 text-amber-500" />
                  <p className="text-sm font-medium">Light</p>
                </button>
                <button
                  onClick={() => { if (!darkMode) toggleDarkMode() }}
                  className={`p-4 rounded-lg border-2 text-center transition-all ${darkMode ? 'border-[var(--onion)] bg-[var(--onion)]/5' : 'border-border hover:border-muted-foreground'}`}
                >
                  <Moon className="size-8 mx-auto mb-2 text-blue-400" />
                  <p className="text-sm font-medium">Dark</p>
                </button>
                <button className="p-4 rounded-lg border-2 border-border text-center hover:border-muted-foreground transition-all">
                  <Monitor className="size-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm font-medium">System</p>
                </button>
              </div>
              <Separator />
              <div className="space-y-3">
                <h4 className="text-sm font-medium">Color Scheme</h4>
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--onion)] border-2 border-[var(--onion)] ring-2 ring-offset-2 ring-[var(--onion)]" title="Onion (Active)" />
                  <div className="w-10 h-10 rounded-full bg-[var(--saffron)] border-2 border-border" title="Saffron" />
                  <div className="w-10 h-10 rounded-full bg-[var(--harvest)] border-2 border-border" title="Harvest" />
                  <div className="w-10 h-10 rounded-full bg-[var(--earth)] border-2 border-border" title="Earth" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Display Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Compact Tables</p>
                  <p className="text-xs text-muted-foreground">Reduce row height in tables for more data</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Large Fonts</p>
                  <p className="text-xs text-muted-foreground">Increase font size for better readability</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Show Sidebar Labels</p>
                  <p className="text-xs text-muted-foreground">Display text alongside icons in sidebar</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Alert Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'Low Stock Alerts', desc: 'Notify when stock falls below minimum level', default: true },
                { label: 'Unsold Consignments', desc: 'Alert for consignments with no sales after 3 days', default: true },
                { label: 'Excess Expenses', desc: 'Notify when expenses exceed 10% of sale value', default: true },
                { label: 'Outstanding Balances', desc: 'Remind about overdue buyer payments', default: true },
                { label: 'Damaged Stock', desc: 'Immediate alert for any damage reports', default: true },
                { label: 'Lorry Arrival', desc: 'Notify when a lorry arrives at the godown', default: false },
                { label: 'Daily Summary', desc: 'End-of-day summary of all transactions', default: true },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch defaultChecked={item.default} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Print Settings */}
        <TabsContent value="printing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Print Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Default Paper Size</Label>
                  <Input defaultValue="A4" readOnly className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>Print Font Size</Label>
                  <Input defaultValue="12pt" readOnly className="bg-muted" />
                </div>
              </div>
              <Separator />
              <div className="space-y-3">
                <h4 className="text-sm font-medium">Print Options</h4>
                {[
                  { label: 'Print Company Header', desc: 'Include company name and address on all prints', default: true },
                  { label: 'Print Signature Line', desc: 'Add signature line at bottom of challans', default: true },
                  { label: 'Thermal Printer Mode', desc: 'Optimize for thermal/receipt printers', default: false },
                  { label: 'Double-sided Printing', desc: 'Print on both sides for A4 sheets', default: false },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch defaultChecked={item.default} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Management */}
        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                User Management
                <Button size="sm" className="gap-1.5">
                  <User className="size-3.5" /> Add User
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { name: 'Admin', role: 'Admin', status: 'Active', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
                  { name: 'Ravi Kumar', role: 'Staff', status: 'Active', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
                  { name: 'Suresh Menon', role: 'Accountant', status: 'Active', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' },
                  { name: 'Prakash Yadav', role: 'Godown Manager', status: 'Active', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' },
                  { name: 'Amit Patil', role: 'Staff', status: 'Inactive', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400' },
                ].map((user) => (
                  <div key={user.name} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[var(--onion)]/10 flex items-center justify-center text-[var(--onion)] font-semibold text-sm">
                        {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={user.color}>{user.status}</Badge>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Role Permissions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium">Permission</th>
                      <th className="text-center py-2 px-3 font-medium">Admin</th>
                      <th className="text-center py-2 px-3 font-medium">Staff</th>
                      <th className="text-center py-2 px-3 font-medium">Accountant</th>
                      <th className="text-center py-2 px-3 font-medium">Godown Mgr</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Dashboard', true, true, true, false],
                      ['Consignment Entry', true, true, false, true],
                      ['Challan Management', true, true, false, false],
                      ['Sales Proceeding', true, false, true, false],
                      ['Expense Entry', true, true, true, false],
                      ['Stock Management', true, true, false, true],
                      ['Reports', true, false, true, false],
                      ['Master Data', true, false, false, false],
                      ['Settings', true, false, false, false],
                    ].map(([perm, ...roles]) => (
                      <tr key={perm} className="border-b last:border-0">
                        <td className="py-2 px-3">{perm}</td>
                        {(roles).map((allowed, i) => (
                          <td key={i} className="text-center py-2 px-3">
                            {allowed ? (
                              <span className="text-green-600 text-lg">&#10003;</span>
                            ) : (
                              <span className="text-red-400 text-lg">&#10005;</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button */}
      <div className="flex items-center gap-3 pt-2">
        <Button onClick={handleSave} className="gap-1.5 bg-[var(--onion)] hover:bg-[var(--onion)]/90 text-[var(--onion-foreground)]">
          <Save className="size-4" />
          {saved ? 'Saved!' : 'Save Settings'}
        </Button>
        <Button variant="outline">Reset to Defaults</Button>
      </div>
    </div>
  )
}
