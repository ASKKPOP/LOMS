import Link from 'next/link'
import { Shield, Users, ArrowRight } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">LOMS</h1>
        <p className="text-xl text-gray-600">Logistics & Inventory Management System</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl w-full">
        <Link 
          href="/admin/dashboard"
          className="group relative bg-white p-8 rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-all flex flex-col items-center text-center space-y-4"
        >
          <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-600 transition-colors">
            <Shield className="h-8 w-8 text-blue-600 group-hover:text-white transition-colors" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Admin Portal</h2>
            <p className="text-gray-500 mt-2">Manage inventory, shipments, and staff reports.</p>
          </div>
          <div className="mt-4 flex items-center text-blue-600 font-medium">
            Access Dashboard <ArrowRight className="ml-2 h-4 w-4" />
          </div>
        </Link>

        <Link 
          href="/staff/clock"
          className="group relative bg-white p-8 rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-all flex flex-col items-center text-center space-y-4"
        >
          <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center group-hover:bg-green-600 transition-colors">
            <Users className="h-8 w-8 text-green-600 group-hover:text-white transition-colors" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Staff Portal</h2>
            <p className="text-gray-500 mt-2">Clock in/out and view schedule.</p>
          </div>
          <div className="mt-4 flex items-center text-green-600 font-medium">
            Clock In <ArrowRight className="ml-2 h-4 w-4" />
          </div>
        </Link>
      </div>
      
      <div className="mt-12 text-sm text-gray-400">
        &copy; {new Date().getFullYear()} LOMS System
      </div>
    </div>
  )
}
