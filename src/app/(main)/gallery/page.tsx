'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, Calendar, Download } from 'lucide-react'

interface TryOnHistory {
  id: string
  personImageUrl: string
  garmentImageUrl: string
  resultImageUrl: string | null
  status: string
  createdAt: string
}

export default function GalleryPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [history, setHistory] = useState<TryOnHistory[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!session) {
      router.push('/login')
      return
    }

    fetchHistory()
  }, [session, router])

  const fetchHistory = async () => {
    try {
      const response = await fetch('/api/tryon/history')
      if (!response.ok) throw new Error('Failed to fetch history')
      
      const data = await response.json()
      setHistory(data)
    } catch (error) {
      console.error('Failed to fetch history:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleDownload = async (imageUrl: string, id: string) => {
    if (typeof window === 'undefined') return
    
    try {
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = `tryon-${id}.jpg`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Download failed:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">我的试衣历史</h1>
        <p className="text-muted-foreground">
          查看您之前的AI试衣记录
        </p>
      </div>

      {history.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground mb-4">
              您还没有试衣记录
            </p>
            <Link href="/tryon">
              <Button variant="gradient">开始试衣</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {history.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <CardContent className="p-0">
                {item.resultImageUrl && item.status === 'SUCCEEDED' ? (
                  <Link href={`/tryon/${item.id}`}>
                    <div className="relative aspect-[3/4] cursor-pointer hover:opacity-90 transition-opacity">
                      <Image
                        src={item.resultImageUrl}
                        alt="试衣效果"
                        fill
                        className="object-cover"
                      />
                    </div>
                  </Link>
                ) : (
                  <div className="aspect-[3/4] bg-muted flex items-center justify-center">
                    <p className="text-muted-foreground text-sm">
                      {item.status === 'PROCESSING' ? '处理中...' : '处理失败'}
                    </p>
                  </div>
                )}
                
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(item.createdAt)}</span>
                  </div>
                  
                  {item.resultImageUrl && item.status === 'SUCCEEDED' && (
                    <div className="flex gap-2">
                      <Link href={`/tryon/${item.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full">
                          查看详情
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(item.resultImageUrl!, item.id)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}