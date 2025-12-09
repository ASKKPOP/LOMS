'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/custom/Button'
import { Input } from '@/components/custom/Input'
import { Badge } from '@/components/custom/Badge'
import { getShipments, createShipment, updateShipmentStatus, uploadDocument } from '@/app/actions/shipment'
import { Truck, FileText, Plus, Upload, Download, ExternalLink } from 'lucide-react'
import { format } from 'date-fns'

interface Shipment {
  id: string
  containerNumber: string
  sealNumber: string | null
  weight: number | null
  date: Date
  shippingLine: string | null
  status: string
  documents: Document[]
}

interface Document {
  id: string
  name: string
  url: string
  type: string
}

export default function ShipmentsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [showForm, setShowForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // File upload state
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [documentType, setDocumentType] = useState('INVOICE')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const data = await getShipments()
    setShipments(data as any) // Type assertion due to serialization
  }

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    const formData = new FormData(e.currentTarget)
    
    const result = await createShipment(formData)
    if (result.success) {
      setShowForm(false)
      loadData()
      e.currentTarget.reset()
    } else {
      alert('Failed to create shipment')
    }
    setIsSubmitting(false)
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    await updateShipmentStatus(id, newStatus)
    loadData()
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedShipmentId || !uploadFile) return

    setIsSubmitting(true)
    const formData = new FormData()
    formData.append('file', uploadFile)
    formData.append('type', documentType)

    const result = await uploadDocument(selectedShipmentId, formData)
    if (result.success) {
      setSelectedShipmentId(null)
      setUploadFile(null)
      loadData()
    } else {
      alert('Upload failed')
    }
    setIsSubmitting(false)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'LOADING': return 'warning'
      case 'COMPLETED': return 'success'
      case 'SHIPPED': return 'default'
      default: return 'secondary'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Shipment Management</h1>
        <div className="space-x-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="mr-2 h-4 w-4" />
            New Shipment
          </Button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">New Shipment</h2>
          <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Container Number</label>
              <Input name="containerNumber" required placeholder="ABCD1234567" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Seal Number</label>
              <Input name="sealNumber" placeholder="123456" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
              <Input name="weight" type="number" step="0.01" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <Input name="date" type="date" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Shipping Line</label>
              <Input name="shippingLine" placeholder="Maersk, MSC..." />
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? 'Creating...' : 'Create Shipment'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Upload Modal (Simplified as inline form for now) */}
      {selectedShipmentId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Upload Document</h2>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
                <select 
                  className="w-full h-10 rounded-md border border-gray-300 px-3"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                >
                  <option value="INVOICE">Invoice</option>
                  <option value="FORM_6">Form 6</option>
                  <option value="FORM_9">Form 9</option>
                  <option value="OBL">Original BL</option>
                  <option value="COI">COI</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">File</label>
                <input 
                  type="file" 
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  required
                />
              </div>
              <div className="flex space-x-2 justify-end">
                <Button variant="outline" type="button" onClick={() => setSelectedShipmentId(null)}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting}>Upload</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 font-medium">
              <tr>
                <th className="px-4 py-3">Container</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Line</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Docs</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {shipments.map((shipment) => (
                <tr key={shipment.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{shipment.containerNumber}</td>
                  <td className="px-4 py-3">
                    {format(new Date(shipment.date), 'MMM d, yyyy')}
                  </td>
                  <td className="px-4 py-3">{shipment.shippingLine}</td>
                  <td className="px-4 py-3">
                    <Badge variant={getStatusColor(shipment.status) as any}>
                      {shipment.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {shipment.documents.map(doc => (
                        <a 
                          key={doc.id} 
                          href={doc.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center px-2 py-1 rounded bg-gray-100 text-xs text-blue-600 hover:bg-gray-200"
                          title={doc.name}
                        >
                          <FileText className="h-3 w-3 mr-1" />
                          {doc.type}
                        </a>
                      ))}
                      <button 
                        onClick={() => setSelectedShipmentId(shipment.id)}
                        className="inline-flex items-center px-2 py-1 rounded bg-blue-50 text-xs text-blue-600 hover:bg-blue-100"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      className="text-xs border-gray-300 rounded-md shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                      value={shipment.status}
                      onChange={(e) => handleStatusChange(shipment.id, e.target.value)}
                    >
                      <option value="LOADING">Loading</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="VGM_SUBMITTED">VGM Submitted</option>
                      <option value="SHIPPED">Shipped</option>
                    </select>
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

