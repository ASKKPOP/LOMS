'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/custom/Button'
import { getUsers, getTimesheets, createUser } from '@/app/actions/staff'
import { Users, Clock, Plus } from 'lucide-react'
import { format, differenceInHours, differenceInMinutes } from 'date-fns'

export default function StaffAdminPage() {
  const [users, setUsers] = useState<any[]>([])
  const [timesheets, setTimesheets] = useState<any[]>([])
  const [showUserForm, setShowUserForm] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [u, t] = await Promise.all([getUsers(), getTimesheets()])
    setUsers(u)
    setTimesheets(t)
  }

  const handleCreateUser = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      const fd = new FormData(e.currentTarget)
      const data = {
          email: fd.get('email') as string,
          firstName: fd.get('firstName') as string,
          lastName: fd.get('lastName') as string,
          role: 'STAFF', // Default
          password: 'password123' // Default for now
      }
      await createUser(data)
      setShowUserForm(false)
      loadData()
  }

  const formatDuration = (start: Date, end: Date | null) => {
    if (!end) return 'Active'
    const minutes = differenceInMinutes(new Date(end), new Date(start))
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Staff Management</h1>
        <Button onClick={() => setShowUserForm(!showUserForm)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Staff
        </Button>
      </div>

      {showUserForm && (
          <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
              <h2 className="text-lg font-semibold mb-4">Add New Staff</h2>
              <form onSubmit={handleCreateUser} className="grid grid-cols-3 gap-4">
                  <input name="firstName" placeholder="First Name" className="border p-2 rounded" required />
                  <input name="lastName" placeholder="Last Name" className="border p-2 rounded" required />
                  <input name="email" placeholder="Email" className="border p-2 rounded" required />
                  <Button type="submit">Create</Button>
              </form>
          </div>
      )}

      {/* Staff List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200 flex items-center space-x-2">
          <Users className="h-5 w-5 text-gray-500" />
          <h2 className="text-lg font-semibold">Staff Directory</h2>
        </div>
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {users.map(user => (
            <div key={user.id} className="p-4 border rounded-lg flex items-center space-x-3">
              <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">
                {user.firstName?.[0]}{user.lastName?.[0]}
              </div>
              <div>
                <p className="font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Timesheets */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200 flex items-center space-x-2">
          <Clock className="h-5 w-5 text-gray-500" />
          <h2 className="text-lg font-semibold">Recent Timesheets</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 font-medium">
              <tr>
                <th className="px-4 py-3">Staff</th>
                <th className="px-4 py-3">Clock In</th>
                <th className="px-4 py-3">Clock Out</th>
                <th className="px-4 py-3">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {timesheets.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">
                    {entry.user ? `${entry.user.firstName} ${entry.user.lastName}` : 'Unknown'}
                  </td>
                  <td className="px-4 py-3">{format(new Date(entry.clockIn), 'MMM d, HH:mm')}</td>
                  <td className="px-4 py-3">
                    {entry.clockOut ? format(new Date(entry.clockOut), 'MMM d, HH:mm') : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      !entry.clockOut ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {formatDuration(entry.clockIn, entry.clockOut)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

