import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { tryOnClient } from '@/lib/api/alibaba-cloud'
import { apiRateLimiter, taskQueue } from '@/lib/api/rate-limiter'
import { createTryOnSession, updateTryOnSession } from '@/lib/db/utils'
import { handleAPIError } from '@/lib/errors'
import { put } from '@vercel/blob'

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      )
    }

    // Check rate limit
    const rateLimitResult = await apiRateLimiter.checkLimit(session.user.id)
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: '请求过于频繁，请稍后再试' },
        { status: 429 }
      )
    }

    // Parse form data
    const formData = await request.formData()
    const personImage = formData.get('personImage') as File
    const garmentImage = formData.get('garmentImage') as File

    if (!personImage || !garmentImage) {
      return NextResponse.json(
        { error: '请上传人物照片和服装图片' },
        { status: 400 }
      )
    }

    // Validate images
    const personValidation = await tryOnClient.validateImage(personImage)
    if (!personValidation.isValid) {
      return NextResponse.json(
        { error: personValidation.error },
        { status: 400 }
      )
    }

    const garmentValidation = await tryOnClient.validateImage(garmentImage)
    if (!garmentValidation.isValid) {
      return NextResponse.json(
        { error: garmentValidation.error },
        { status: 400 }
      )
    }

    // Upload images to blob storage
    const [personBlob, garmentBlob] = await Promise.all([
      put(`tryon/${session.user.id}/person-${Date.now()}.jpg`, personImage, {
        access: 'public',
      }),
      put(`tryon/${session.user.id}/garment-${Date.now()}.jpg`, garmentImage, {
        access: 'public',
      }),
    ])

    // Create database session
    const tryOnSession = await createTryOnSession(
      session.user.id,
      personBlob.url,
      garmentBlob.url
    )

    // Submit to AI API with queue management
    const taskResult = await taskQueue.add(async () => {
      return tryOnClient.createTask({
        person_image_url: personBlob.url,
        top_garment_url: garmentBlob.url,
      })
    })

    // Update session with task ID
    await updateTryOnSession(tryOnSession.id, {
      taskId: taskResult.output.task_id,
      status: 'PROCESSING',
    })

    return NextResponse.json({
      sessionId: tryOnSession.id,
      taskId: taskResult.output.task_id,
      status: 'processing',
      estimatedTime: 30, // seconds
    })
  } catch (error) {
    const errorResponse = await handleAPIError(error)
    return NextResponse.json(
      { error: errorResponse.error },
      { status: errorResponse.code }
    )
  }
}