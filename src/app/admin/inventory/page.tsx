'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/custom/Button'
import { Input } from '@/components/custom/Input'
import { Badge } from '@/components/custom/Badge'
import { submitDailyCount, getCurrentInventory, getInventoryHistory } from '@/app/actions/inventory'
import { Layers, History, Plus } from 'lucide-react'
import { format } from 'date-fns'

export default function InventoryPage() {
  const [currentCounts, setCurrentCounts] = useState<{ CAR: number; TRUCK: number; MIXED: number }>({
    CAR: 0,
    TRUCK: 0,
    MIXED: 0,
  })
  const [history, setHistory] = useState<any[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newCount, setNewCount] = useState({
    carCount: '',
    truckCount: '',
    mixedCount: '',
  })
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [counts, hist] = await Promise.all([
      getCurrentInventory(),
      getInventoryHistory()
    ])
    setCurrentCounts(counts)
    setHistory(hist)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    // TODO: Get actual user ID from auth
    const userId = '1' // Mock ID

    const result = await submitDailyCount({
      carCount: parseInt(newCount.carCount) || 0,
      truckCount: parseInt(newCount.truckCount) || 0,
      mixedCount: parseInt(newCount.mixedCount) || 0,
      userId,
    })

    if (result.success) {
      setNewCount({ carCount: '', truckCount: '', mixedCount: '' })
      setShowForm(false)
      loadData()
    } else {
      alert('Failed to submit count. Make sure database is running and user exists.')
    }
    setIsSubmitting(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" />
          New Daily Count
        </Button>
      </div>

      {/* Current Status Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-500">Car Tires</h3>
            <Layers className="h-4 w-4 text-blue-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{currentCounts.CAR}</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-500">Truck Tires</h3>
            <Layers className="h-4 w-4 text-green-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{currentCounts.TRUCK}</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-500">Mixed Tires</h3>
            <Layers className="h-4 w-4 text-orange-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{currentCounts.MIXED}</div>
        </div>
      </div>

      {/* Input Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Submit Daily Count</h2>
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Car Tires</label>
              <Input
                type="number"
                value={newCount.carCount}
                onChange={(e) => setNewCount({ ...newCount, carCount: e.target.value })}
                required
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Truck Tires</label>
              <Input
                type="number"
                value={newCount.truckCount}
                onChange={(e) => setNewCount({ ...newCount, truckCount: e.target.value })}
                required
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mixed Tires</label>
              <Input
                type="number"
                value={newCount.mixedCount}
                onChange={(e) => setNewCount({ ...newCount, mixedCount: e.target.value })}
                required
                min="0"
              />
            </div>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Count'}
            </Button>
          </form>
        </div>
      )}

      {/* History Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex items-center space-x-2">
          <History className="h-5 w-5 text-gray-500" />
          <h2 className="text-lg font-semibold">Count History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 font-medium">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Car</th>
                <th className="px-4 py-3">Truck</th>
                <th className="px-4 py-3">Mixed</th>
                <th className="px-4 py-3">Submitted By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    No history found
                  </td>
                </tr>
              ) : (
                history.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      {format(new Date(entry.createdAt), 'MMM d, yyyy HH:mm')}
                    </td>
                    <td className="px-4 py-3">{entry.carCount}</td>
                    <td className="px-4 py-3">{entry.truckCount}</td>
                    <td className="px-4 py-3">{entry.mixedCount}</td>
                    <td className="px-4 py-3">
                      {entry.user ? `${entry.user.firstName} ${entry.user.lastName}` : 'Unknown'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

