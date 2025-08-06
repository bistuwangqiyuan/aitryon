'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { ImageUploader } from '@/components/tryon/ImageUploader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, ArrowRight } from 'lucide-react'

export default function TryOnPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [personFile, setPersonFile] = useState<File | null>(null)
  const [garmentFile, setGarmentFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    if (session === null) {
      router.push('/login')
    }
  }, [session, router])

  if (!session) {
    return null
  }

  const handlePersonUpload = async (file: File) => {
    setPersonFile(file)
  }

  const handleGarmentUpload = async (file: File) => {
    setGarmentFile(file)
  }

  const handleStartTryOn = async () => {
    if (!personFile || !garmentFile) return

    setIsProcessing(true)
    
    try {
      const formData = new FormData()
      formData.append('personImage', personFile)
      formData.append('garmentImage', garmentFile)

      const response = await fetch('/api/tryon/create', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || '处理失败')
      }

      const data = await response.json()
      router.push(`/tryon/${data.sessionId}`)
    } catch (error) {
      console.error('Try-on failed:', error)
      // Handle error with toast or alert
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">AI智能试衣</h1>
          <p className="text-muted-foreground">
            上传您的照片和想要试穿的服装，AI将为您生成逼真的试衣效果
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>步骤1：上传人物照片</CardTitle>
            </CardHeader>
            <CardContent>
              <ImageUploader
                type="person"
                onUpload={handlePersonUpload}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>步骤2：选择服装图片</CardTitle>
            </CardHeader>
            <CardContent>
              <ImageUploader
                type="garment"
                onUpload={handleGarmentUpload}
              />
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Button
            size="lg"
            variant="gradient"
            onClick={handleStartTryOn}
            disabled={!personFile || !garmentFile || isProcessing}
            className="min-w-[200px]"
          >
            {isProcessing ? (
              <>
                <Sparkles className="mr-2 h-5 w-5 animate-spin" />
                处理中...
              </>
            ) : (
              <>
                开始试衣
                <ArrowRight className="ml-2 h-5 w-5" />
              </>
            )}
          </Button>
        </div>

        {/* Sample Images Section */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold mb-4">或使用示例图片</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Sample images will be loaded from database */}
          </div>
        </div>
      </div>
    </div>
  )
}