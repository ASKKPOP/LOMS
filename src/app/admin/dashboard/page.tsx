'use client'

import { useState, useEffect } from 'react'
import { getCurrentInventory, getInventoryHistory } from '@/app/actions/inventory'
import { getShipments } from '@/app/actions/shipment'
import { getTimesheets } from '@/app/actions/staff'
import { Layers, Truck, Users, ArrowUpRight, ArrowRight } from 'lucide-react'
import { Button } from '@/components/custom/Button'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'

export default function DashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState({
    inventory: { CAR: 0, TRUCK: 0, MIXED: 0 },
    activeShipments: 0,
    activeStaff: 0
  })
  const [recentActivity, setRecentActivity] = useState<any[]>([])

  useEffect(() => {
    async function load() {
      const [inv, shipments, timesheets] = await Promise.all([
        getCurrentInventory(),
        getShipments(),
        getTimesheets()
      ])
      
      const activeShipments = shipments.filter((s: any) => s.status !== 'SHIPPED').length
      const activeStaff = timesheets.filter((t: any) => !t.clockOut).length

      setStats({
        inventory: inv,
        activeShipments,
        activeStaff
      })

      // Combine recent activity (mocked combination for display)
      const recent = [
        ...shipments.slice(0, 3).map((s: any) => ({
          id: s.id,
          type: 'SHIPMENT',
          title: `Shipment ${s.containerNumber} - ${s.status}`,
          date: s.createdAt,
          icon: <Truck className="h-4 w-4 text-blue-500" />
        })),
        ...timesheets.slice(0, 3).map((t: any) => ({
          id: t.id,
          type: 'STAFF',
          title: `${t.user?.firstName} ${t.clockOut ? 'Clocked Out' : 'Clocked In'}`,
          date: t.updatedAt,
          icon: <Users className="h-4 w-4 text-green-500" />
        }))
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5)

      setRecentActivity(recent)
    }
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">{format(new Date(), 'EEEE, MMMM do, yyyy')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Inventory Card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-700">Inventory</h2>
            <Layers className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Car</span>
              <span className="font-bold">{stats.inventory.CAR}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Truck</span>
              <span className="font-bold">{stats.inventory.TRUCK}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Mixed</span>
              <span className="font-bold">{stats.inventory.MIXED}</span>
            </div>
          </div>
          <Button 
            className="w-full mt-4" 
            variant="outline" 
            size="sm"
            onClick={() => router.push('/admin/inventory')}
          >
            Manage Inventory
          </Button>
        </div>

        {/* Shipments Card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-700">Shipments</h2>
            <Truck className="h-5 w-5 text-gray-400" />
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-2">
            {stats.activeShipments}
          </div>
          <p className="text-sm text-gray-500 mb-4">Active containers</p>
          <Button 
            className="w-full" 
            variant="outline" 
            size="sm"
            onClick={() => router.push('/admin/shipments')}
          >
            View Shipments
          </Button>
        </div>

        {/* Staff Card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-700">Staff</h2>
            <Users className="h-5 w-5 text-gray-400" />
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-2">
            {stats.activeStaff}
          </div>
          <p className="text-sm text-gray-500 mb-4">Currently clocked in</p>
          <Button 
            className="w-full" 
            variant="outline" 
            size="sm"
            onClick={() => router.push('/admin/staff')}
          >
            Manage Staff
          </Button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {recentActivity.map((activity) => (
            <div key={activity.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gray-100 rounded-full">
                  {activity.icon}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                  <p className="text-xs text-gray-500">{format(new Date(activity.date), 'HH:mm - MMM d')}</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-gray-400" />
            </div>
          ))}
          {recentActivity.length === 0 && (
            <div className="p-8 text-center text-gray-500">No recent activity</div>
          )}
        </div>
      </div>
    </div>
  )
}

