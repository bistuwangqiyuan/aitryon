import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getUserTryOnSessions } from '@/lib/db/utils'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      )
    }

    // Get user's try-on history
    const history = await getUserTryOnSessions(session.user.id, 50)

    return NextResponse.json(history)
  } catch (error) {
    console.error('Failed to fetch history:', error)
    return NextResponse.json(
      { error: '获取历史记录失败' },
      { status: 500 }
    )
  }
}