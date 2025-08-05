import { prisma } from './prisma'
import type { TryOnStatus } from '@prisma/client'

export async function createTryOnSession(
  userId: string,
  personImageUrl: string,
  garmentImageUrl: string
) {
  return prisma.tryOnSession.create({
    data: {
      userId,
      personImageUrl,
      garmentImageUrl,
      status: 'PENDING',
    },
  })
}

export async function updateTryOnSession(
  id: string,
  data: {
    taskId?: string
    status?: TryOnStatus
    resultImageUrl?: string
    error?: string
    metadata?: any
  }
) {
  return prisma.tryOnSession.update({
    where: { id },
    data,
  })
}

export async function getTryOnSession(id: string) {
  return prisma.tryOnSession.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  })
}

export async function getTryOnSessionByTaskId(taskId: string) {
  return prisma.tryOnSession.findUnique({
    where: { taskId },
  })
}

export async function getUserTryOnSessions(userId: string, limit = 20) {
  return prisma.tryOnSession.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
}

export async function getSampleImages(type?: 'PERSON' | 'GARMENT') {
  return prisma.sampleImage.findMany({
    where: {
      isActive: true,
      ...(type && { type }),
    },
    orderBy: { createdAt: 'desc' },
  })
}

// Clean up old sessions (24 hours)
export async function cleanupOldSessions() {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
  
  return prisma.tryOnSession.deleteMany({
    where: {
      createdAt: {
        lt: oneDayAgo,
      },
      status: {
        in: ['FAILED', 'SUCCEEDED'],
      },
    },
  })
}