'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { writeFile } from 'fs/promises'
import { join } from 'path'

export async function getShipments() {
  try {
    return await prisma.shipment.findMany({
      orderBy: { createdAt: 'desc' },
      include: { documents: true },
    })
  } catch (error) {
    return []
  }
}

export async function createShipment(formData: FormData) {
  try {
    const containerNumber = formData.get('containerNumber') as string
    const sealNumber = formData.get('sealNumber') as string
    const weight = parseFloat(formData.get('weight') as string)
    const date = new Date(formData.get('date') as string)
    const shippingLine = formData.get('shippingLine') as string
    const status = formData.get('status') as string || 'LOADING'

    const shipment = await prisma.shipment.create({
      data: {
        containerNumber,
        sealNumber,
        weight,
        date,
        shippingLine,
        status,
      },
    })

    revalidatePath('/admin/shipments')
    return { success: true, shipment }
  } catch (error) {
    console.error('Create shipment error:', error)
    return { success: false, error: 'Failed to create shipment' }
  }
}

export async function updateShipmentStatus(id: string, status: string) {
  try {
    await prisma.shipment.update({
      where: { id },
      data: { status },
    })
    revalidatePath('/admin/shipments')
    return { success: true }
  } catch (error) {
    return { success: false }
  }
}

export async function uploadDocument(shipmentId: string, formData: FormData) {
  try {
    const file = formData.get('file') as File
    const type = formData.get('type') as string // INVOICE, FORM_6, etc.

    if (!file) return { success: false, error: 'No file provided' }

    // Save file locally (in production, use S3)
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    
    // Ensure uploads directory exists
    // We mounted ./uploads to /app/uploads in docker-compose
    // In local dev without docker, we need to make sure ./public/uploads or ./uploads exists.
    // I'll use ./public/uploads for easy access via URL.
    const uploadDir = join(process.cwd(), 'public', 'uploads')
    // Ensure it exists (I can't easily do mkdir -p here without import fs, I'll rely on setup or just fail if not present)
    // Actually I imported writeFile from fs/promises. I can import mkdir too.
    const { mkdir } = require('fs/promises')
    await mkdir(uploadDir, { recursive: true })
    
    const fileName = `${Date.now()}-${file.name}`
    const filePath = join(uploadDir, fileName)
    
    await writeFile(filePath, buffer)
    
    const url = `/uploads/${fileName}`

    await prisma.document.create({
      data: {
        name: file.name,
        url,
        type,
        shipmentId,
      },
    })

    revalidatePath('/admin/shipments')
    return { success: true }
  } catch (error) {
    console.error('Upload error:', error)
    return { success: false, error: 'Failed to upload document' }
  }
}

