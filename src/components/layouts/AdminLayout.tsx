'use client'

import { useState, useEffect, ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/custom/Button'
import { Badge } from '@/components/custom/Badge'
import {
  LayoutDashboard,
  Package,
  Truck,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  User,
  Shield,
  Layers
} from 'lucide-react'

interface AdminUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'ADMIN' | 'STAFF'
}

interface NavItem {
  id: string
  title: string
  href?: string
  icon: ReactNode
  badge?: number | string
  children?: NavItem[]
}

interface AdminLayoutProps {
  children: ReactNode
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [adminUser, setAdminUser] = useState<AdminUser | null>({
    id: '1',
    email: 'admin@loms.com',
    firstName: 'Admin',
    lastName: 'User',
    role: 'ADMIN'
  }) // Mock user for now
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [expandedGroups, setExpandedGroups] = useState<string[]>([])

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const handleLogout = () => {
    // router.push('/login')
    console.log('Logout')
  }

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      href: '/admin/dashboard',
      icon: <LayoutDashboard className="h-5 w-5" />
    },
    {
      id: 'inventory',
      title: 'Inventory',
      href: '/admin/inventory',
      icon: <Layers className="h-5 w-5" />
    },
    {
      id: 'shipments',
      title: 'Shipments',
      href: '/admin/shipments',
      icon: <Truck className="h-5 w-5" />
    },
    {
      id: 'staff',
      title: 'Staff',
      href: '/admin/staff',
      icon: <Users className="h-5 w-5" />
    },
    {
      id: 'settings',
      title: 'Settings',
      href: '/admin/settings',
      icon: <Settings className="h-5 w-5" />
    }
  ]

  // Auto-expand groups based on active route
  useEffect(() => {
    const activeGroup = navItems.find(item =>
      item.children?.some(child => child.href === pathname)
    )
    if (activeGroup) {
      setExpandedGroups(prev => {
        if (!prev.includes(activeGroup.id)) {
          return [...prev, activeGroup.id]
        }
        return prev
      })
    }
  }, [pathname])

  const toggleGroup = (groupId: string) => {
    if (!sidebarOpen) {
      setSidebarOpen(true)
      setExpandedGroups([groupId])
    } else {
      setExpandedGroups(prev =>
        prev.includes(groupId)
          ? prev.filter(id => id !== groupId)
          : [...prev, groupId]
      )
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Fixed Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm border-b border-gray-200">
        <div className="h-16 flex items-center justify-between px-4">
          {/* Left: Logo and Menu Toggle */}
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSidebar}
              className="hidden lg:flex"
              title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              {sidebarOpen ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSidebar}
              className="lg:hidden"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-blue-600" />
              {sidebarOpen && (
                <div>
                  <h1 className="text-lg font-semibold text-gray-900">LOMS</h1>
                  <p className="text-xs text-gray-500 hidden sm:block">Logistics Management</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Account Menu */}
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="h-5 w-5 text-gray-400" />
              <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
            </Button>
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                className="flex items-center space-x-2"
              >
                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-sm font-semibold">
                  {adminUser?.firstName?.[0] || 'A'}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-gray-900">
                    {adminUser?.firstName} {adminUser?.lastName}
                  </p>
                  <p className="text-xs text-gray-500">{adminUser?.role}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </Button>

              {accountMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setAccountMenuOpen(false)}
                  ></div>
                  <div
                    className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-20"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="p-4 border-b border-gray-200">
                      <p className="text-sm font-semibold text-gray-900">
                        {adminUser?.firstName} {adminUser?.lastName}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{adminUser?.email}</p>
                    </div>
                    <div className="py-2">
                      <button
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                        onClick={() => router.push('/admin/settings')}
                      >
                        <Settings className="h-4 w-4" />
                        <span>Settings</span>
                      </button>
                    </div>
                    <div className="border-t border-gray-200 py-2">
                      <button
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                        onClick={handleLogout}
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Log out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 pt-16">
        {/* Sidebar */}
        <aside
          className={cn(
            'fixed left-0 top-16 bottom-0 z-40 bg-white border-r border-gray-200 transition-all duration-300 ease-in-out overflow-y-auto',
            sidebarOpen ? 'w-64' : 'w-0 lg:w-16',
            !sidebarOpen && 'lg:translate-x-0',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          )}
        >
          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.children && item.children.some(c => c.href === pathname));
              
              if (item.children) {
                 // Simplified Group Logic (omitted for brevity if not needed, but keeping structure)
                 // For now, assuming flat list mostly, but if groups needed, use similar logic to reference
                 return null 
              }

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.href) router.push(item.href)
                  }}
                  className={cn(
                    'w-full flex items-center space-x-3 rounded-lg text-sm font-medium transition-colors cursor-pointer',
                    sidebarOpen ? 'px-4 py-3' : 'lg:px-2 lg:py-3 lg:justify-center px-4 py-3',
                    isActive
                      ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  )}
                  title={!sidebarOpen ? item.title : undefined}
                >
                  <span className={cn(
                    'flex-shrink-0',
                    isActive ? 'text-blue-600' : 'text-gray-400'
                  )}>
                    {item.icon}
                  </span>
                  {sidebarOpen && (
                    <span className="flex-1 text-left">{item.title}</span>
                  )}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main
          className={cn(
            'flex-1 transition-all duration-300 bg-gray-50',
            sidebarOpen ? 'lg:ml-64' : 'lg:ml-16'
          )}
        >
          <div className="p-6 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

