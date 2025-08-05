import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { tryOnClient } from '@/lib/api/alibaba-cloud'
import { getTryOnSession, updateTryOnSession } from '@/lib/db/utils'
import { handleAPIError } from '@/lib/errors'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      )
    }

    // Get try-on session
    const tryOnSession = await getTryOnSession(params.id)
    if (!tryOnSession) {
      return NextResponse.json(
        { error: '会话不存在' },
        { status: 404 }
      )
    }

    // Check ownership
    if (tryOnSession.userId !== session.user.id) {
      return NextResponse.json(
        { error: '无权访问' },
        { status: 403 }
      )
    }

    // If already completed, return cached result
    if (tryOnSession.status === 'SUCCEEDED' || tryOnSession.status === 'FAILED') {
      return NextResponse.json({
        status: tryOnSession.status.toLowerCase(),
        resultUrl: tryOnSession.resultImageUrl,
        error: tryOnSession.error,
      })
    }

    // Check task status from AI API
    if (!tryOnSession.taskId) {
      return NextResponse.json({
        status: 'pending',
        error: 'Task ID not found',
      })
    }

    const taskStatus = await tryOnClient.getTaskStatus(tryOnSession.taskId)

    // Update database based on status
    if (taskStatus.output.task_status === 'SUCCEEDED') {
      const resultUrl = taskStatus.output.results?.[0]?.url
      if (resultUrl) {
        await updateTryOnSession(params.id, {
          status: 'SUCCEEDED',
          resultImageUrl: resultUrl,
          metadata: {
            usage: taskStatus.usage,
            completedAt: new Date().toISOString(),
          },
        })

        return NextResponse.json({
          status: 'succeeded',
          resultUrl: resultUrl,
          progress: 100,
        })
      }
    } else if (taskStatus.output.task_status === 'FAILED') {
      await updateTryOnSession(params.id, {
        status: 'FAILED',
        error: taskStatus.output.message || '处理失败',
      })

      return NextResponse.json({
        status: 'failed',
        error: taskStatus.output.message || '处理失败',
      })
    }

    // Still processing
    return NextResponse.json({
      status: 'processing',
      progress: 50, // Estimate progress
    })
  } catch (error) {
    const errorResponse = await handleAPIError(error)
    return NextResponse.json(
      { error: errorResponse.error },
      { status: errorResponse.code }
    )
  }
}