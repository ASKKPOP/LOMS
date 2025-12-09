'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/custom/Button'
import { getUsers, clockIn, clockOut, getStaffStatus } from '@/app/actions/staff'
import { Clock, CheckCircle, AlertCircle } from 'lucide-react'

export default function ClockPage() {
  const [users, setUsers] = useState<any[]>([])
  const [selectedUserId, setSelectedUserId] = useState<string>('')
  const [status, setStatus] = useState<{ isClockedIn: boolean; startTime?: Date }>({ isClockedIn: false })
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    getUsers().then(setUsers)
  }, [])

  useEffect(() => {
    if (selectedUserId) {
      getStaffStatus(selectedUserId).then(val => setStatus(val as any))
    } else {
      setStatus({ isClockedIn: false })
    }
  }, [selectedUserId])

  const handleClockAction = async (action: 'in' | 'out') => {
    if (!selectedUserId) return

    const result = action === 'in' 
      ? await clockIn(selectedUserId)
      : await clockOut(selectedUserId)

    if (result.success) {
      setMessage({ type: 'success', text: `Successfully clocked ${action}.` })
      const newStatus = await getStaffStatus(selectedUserId)
      setStatus(newStatus as any)
      // Clear message after 3s
      setTimeout(() => setMessage(null), 3000)
    } else {
      setMessage({ type: 'error', text: result.error || 'Action failed' })
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 space-y-8">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
            <Clock className="h-6 w-6 text-blue-600" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">Staff Portal</h2>
          <p className="mt-2 text-sm text-gray-600">Select your name to clock in/out</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Staff Member</label>
            <select
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            >
              <option value="">Select User...</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </option>
              ))}
            </select>
          </div>

          {selectedUserId && (
            <div className="bg-gray-50 p-4 rounded-md text-center">
              <p className="text-sm font-medium text-gray-500">Current Status</p>
              <p className={`text-lg font-bold ${status.isClockedIn ? 'text-green-600' : 'text-gray-500'}`}>
                {status.isClockedIn ? 'CLOCKED IN' : 'CLOCKED OUT'}
              </p>
              {status.startTime && (
                <p className="text-xs text-gray-400 mt-1">
                  Since {new Date(status.startTime).toLocaleTimeString()}
                </p>
              )}
            </div>
          )}

          {message && (
            <div className={`p-4 rounded-md ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'} flex items-center`}>
              {message.type === 'success' ? <CheckCircle className="h-5 w-5 mr-2" /> : <AlertCircle className="h-5 w-5 mr-2" />}
              {message.text}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Button
              className="w-full h-16 text-lg"
              variant={status.isClockedIn ? 'secondary' : 'default'} // Highlight if actionable
              onClick={() => handleClockAction('in')}
              disabled={!selectedUserId || status.isClockedIn}
            >
              Clock In
            </Button>
            <Button
              className="w-full h-16 text-lg"
              variant={status.isClockedIn ? 'destructive' : 'secondary'} // Highlight if actionable
              onClick={() => handleClockAction('out')}
              disabled={!selectedUserId || !status.isClockedIn}
            >
              Clock Out
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

