'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Loader2, Download, Share2, RotateCcw, Check, X } from 'lucide-react'

interface TryOnStatus {
  status: 'pending' | 'processing' | 'succeeded' | 'failed'
  progress?: number
  resultUrl?: string
  error?: string
}

export default function TryOnResultPage() {
  const params = useParams()
  const router = useRouter()
  const [status, setStatus] = useState<TryOnStatus>({ status: 'processing' })
  const [sessionData, setSessionData] = useState<any>(null)

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/tryon/status/${params.id}`)
        if (!response.ok) {
          throw new Error('Failed to fetch status')
        }
        
        const data = await response.json()
        setStatus(data)

        // Continue polling if still processing
        if (data.status === 'processing' || data.status === 'pending') {
          setTimeout(checkStatus, 2000) // Poll every 2 seconds
        }
      } catch (error) {
        console.error('Status check failed:', error)
        setStatus({ status: 'failed', error: '获取状态失败' })
      }
    }

    checkStatus()
  }, [params.id])

  const handleDownload = async () => {
    if (!status.resultUrl || typeof window === 'undefined') return

    try {
      const response = await fetch(status.resultUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = `tryon-result-${params.id}.jpg`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Download failed:', error)
    }
  }

  const handleShare = () => {
    if (typeof window !== 'undefined' && navigator.share && status.resultUrl) {
      navigator.share({
        title: 'AI试衣效果',
        text: '看看我的AI试衣效果！',
        url: window.location.href,
      })
    }
  }

  const handleRetry = () => {
    router.push('/tryon')
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {status.status === 'processing' || status.status === 'pending' ? (
          <Card className="text-center py-12">
            <CardContent>
              <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
              <h2 className="text-2xl font-semibold mb-2">AI正在处理中...</h2>
              <p className="text-muted-foreground mb-4">
                正在为您生成试衣效果，请稍候
              </p>
              {status.progress && (
                <div className="w-full max-w-xs mx-auto bg-secondary rounded-full h-2">
                  <div
                    className="gradient-primary h-2 rounded-full transition-all duration-500"
                    style={{ width: `${status.progress}%` }}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        ) : status.status === 'succeeded' && status.resultUrl ? (
          <>
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 text-green-600 mb-2">
                <Check className="h-5 w-5" />
                <span className="font-semibold">生成成功！</span>
              </div>
              <h1 className="text-2xl font-bold">您的AI试衣效果</h1>
            </div>

            <Card className="mb-6">
              <CardContent className="p-0">
                <div className="relative aspect-[3/4] w-full">
                  <Image
                    src={status.resultUrl}
                    alt="试衣效果"
                    fill
                    className="object-contain rounded-lg"
                    priority
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-wrap gap-4 justify-center">
              <Button onClick={handleDownload} variant="gradient">
                <Download className="mr-2 h-4 w-4" />
                下载图片
              </Button>
              <Button onClick={handleShare} variant="outline">
                <Share2 className="mr-2 h-4 w-4" />
                分享
              </Button>
              <Button onClick={handleRetry} variant="outline">
                <RotateCcw className="mr-2 h-4 w-4" />
                再试一次
              </Button>
            </div>
          </>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <X className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h2 className="text-2xl font-semibold mb-2">生成失败</h2>
              <p className="text-muted-foreground mb-4">
                {status.error || '处理过程中出现错误，请重试'}
              </p>
              <Button onClick={handleRetry} variant="gradient">
                重新开始
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}