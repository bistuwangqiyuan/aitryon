import Link from 'next/link'
import { Sparkles } from 'lucide-react'

export function Footer() {
  return (
    <footer className="w-full border-t border-border bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="font-bold gradient-primary bg-clip-text text-transparent">
                AI试衣
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              基于AI技术的虚拟试衣平台，让您轻松体验不同服装搭配效果。
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-3">网站导航</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-foreground transition-colors">首页</Link></li>
              <li><Link href="/tryon" className="hover:text-foreground transition-colors">开始试衣</Link></li>
              <li><Link href="/gallery" className="hover:text-foreground transition-colors">历史记录</Link></li>
              <li><Link href="/about" className="hover:text-foreground transition-colors">关于我们</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-3">用户服务</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/help" className="hover:text-foreground transition-colors">使用帮助</Link></li>
              <li><Link href="/privacy" className="hover:text-foreground transition-colors">隐私政策</Link></li>
              <li><Link href="/terms" className="hover:text-foreground transition-colors">服务条款</Link></li>
              <li><Link href="/contact" className="hover:text-foreground transition-colors">联系我们</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-3">安全提示</h3>
            <p className="text-sm text-muted-foreground mb-2">
              请上传清晰的正面全身照片以获得最佳效果
            </p>
            <p className="text-sm text-muted-foreground">
              您的数据将被安全加密存储
            </p>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>© 2025 AI试衣. 保留所有权利.</p>
          <p className="mt-1">
            Powered by{' '}
            <a
              href="https://www.alibabacloud.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Alibaba Cloud
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}