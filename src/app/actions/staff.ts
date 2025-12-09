'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function getUsers() {
  try {
    return await prisma.user.findMany({
      orderBy: { lastName: 'asc' },
    })
  } catch (error) {
    return []
  }
}

export async function createUser(data: any) {
    try {
        await prisma.user.create({ data })
        revalidatePath('/admin/staff')
        return { success: true }
    } catch (e) {
        return { success: false, error: 'Failed to create user' }
    }
}

export async function clockIn(userId: string) {
  try {
    const openEntry = await prisma.timeEntry.findFirst({
      where: { userId, clockOut: null },
    })

    if (openEntry) {
      return { success: false, error: 'Already clocked in' }
    }

    await prisma.timeEntry.create({
      data: {
        userId,
        clockIn: new Date(),
      },
    })
    
    revalidatePath('/staff/clock')
    revalidatePath('/admin/staff')
    return { success: true }
  } catch (error) {
    return { success: false, error: 'Clock in failed' }
  }
}

export async function clockOut(userId: string) {
  try {
    const openEntry = await prisma.timeEntry.findFirst({
      where: { userId, clockOut: null },
    })

    if (!openEntry) {
      return { success: false, error: 'Not clocked in' }
    }

    await prisma.timeEntry.update({
      where: { id: openEntry.id },
      data: { clockOut: new Date() },
    })

    revalidatePath('/staff/clock')
    revalidatePath('/admin/staff')
    return { success: true }
  } catch (error) {
    return { success: false, error: 'Clock out failed' }
  }
}

export async function getStaffStatus(userId: string) {
  try {
    const openEntry = await prisma.timeEntry.findFirst({
      where: { userId, clockOut: null },
    })
    return { isClockedIn: !!openEntry, startTime: openEntry?.clockIn }
  } catch (error) {
    return { isClockedIn: false }
  }
}

export async function getTimesheets() {
  try {
    return await prisma.timeEntry.findMany({
      orderBy: { clockIn: 'desc' },
      include: { user: true },
      take: 100
    })
  } catch (error) {
    return []
  }
}

