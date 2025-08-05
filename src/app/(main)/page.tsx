import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Sparkles, Upload, Zap, Shield } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="absolute inset-0 gradient-primary opacity-10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              <span className="gradient-primary bg-clip-text text-transparent">
                AI智能试衣
              </span>
              <br />
              <span className="text-foreground">虚拟穿搭新体验</span>
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground mb-8">
              基于阿里云百炼AI技术，上传照片即可体验不同服装的穿搭效果，
              让您足不出户尝试各种时尚搭配
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/tryon">
                <Button size="lg" variant="gradient" className="w-full sm:w-auto">
                  <Sparkles className="mr-2 h-5 w-5" />
                  立即体验
                </Button>
              </Link>
              <Link href="/gallery">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  查看示例
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">功能特点</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Upload className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">简单易用</h3>
                <p className="text-muted-foreground">
                  只需上传人物照片和服装图片，AI自动完成试衣效果生成
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-full gradient-secondary flex items-center justify-center mx-auto mb-4">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">快速生成</h3>
                <p className="text-muted-foreground">
                  采用先进的AI算法，秒级生成逼真的试衣效果图
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">隐私安全</h3>
                <p className="text-muted-foreground">
                  所有数据加密传输，24小时后自动删除，保护您的隐私
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">使用流程</h2>
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-primary">
                  1
                </div>
                <h3 className="text-lg font-semibold mb-2">上传人物照片</h3>
                <p className="text-sm text-muted-foreground">
                  选择一张正面全身照片
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-primary">
                  2
                </div>
                <h3 className="text-lg font-semibold mb-2">选择服装图片</h3>
                <p className="text-sm text-muted-foreground">
                  上传想要试穿的服装
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-primary">
                  3
                </div>
                <h3 className="text-lg font-semibold mb-2">生成试衣效果</h3>
                <p className="text-sm text-muted-foreground">
                  AI自动生成逼真效果图
                </p>
              </div>
            </div>
          </div>

          <div className="text-center mt-12">
            <Link href="/tryon">
              <Button size="lg" variant="gradient">
                开始试衣
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}