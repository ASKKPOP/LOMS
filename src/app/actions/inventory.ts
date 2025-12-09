'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function submitDailyCount(data: {
  carCount: number
  truckCount: number
  mixedCount: number
  userId: string
}) {
  const { carCount, truckCount, mixedCount, userId } = data

  // Create DailyCount record
  try {
    // Check if user exists first (for safety in dev environment with mock ID)
    // If not, we might fail foreign key constraint.
    // For now, assume user exists or create dummy user if needed?
    // In real app, userId comes from session.
    
    // We'll proceed. The DB constraint will catch if user is missing.
    // However, I haven't seeded the user.
    // I should probably ensure the user exists in the seed or create it if missing in this action for dev convenience?
    // No, that's bad practice. I will seed the DB later or in migration.
    
    // For now, I'll just try to create.
    await prisma.dailyCount.create({
      data: {
        carCount,
        truckCount,
        mixedCount,
        userId,
      },
    })

    // Update InventoryItems (upsert) - Assuming daily count REPLACES current stock (Stock Take)
    await updateInventoryItem('CAR', carCount)
    await updateInventoryItem('TRUCK', truckCount)
    await updateInventoryItem('MIXED', mixedCount)

    revalidatePath('/admin/inventory')
    revalidatePath('/admin/dashboard')
    return { success: true }
  } catch (error) {
    console.error('Failed to submit count:', error)
    return { success: false, error: 'Failed to submit count' }
  }
}

async function updateInventoryItem(type: string, count: number) {
  await prisma.inventoryItem.upsert({
    where: { type },
    update: { count },
    create: { type, count },
  })
}

export async function getInventoryHistory() {
  try {
    return await prisma.dailyCount.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: true },
      take: 20,
    })
  } catch (error) {
    return []
  }
}

export async function getCurrentInventory() {
  try {
    const items = await prisma.inventoryItem.findMany()
    // Convert to map or object
    const map: Record<string, number> = {
      CAR: 0,
      TRUCK: 0,
      MIXED: 0
    }
    items.forEach(item => {
      if (item.type in map) map[item.type] = item.count
    })
    return map
  } catch (error) {
    return { CAR: 0, TRUCK: 0, MIXED: 0 }
  }
}

