'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { Home, Sparkles, MessageSquare, FlaskConical, LogOut, User } from 'lucide-react'

export function Header() {
  const { data: session } = useSession()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg gradient-primary bg-clip-text text-transparent">
                AI试衣
              </span>
            </Link>
            
            <nav className="hidden md:flex items-center gap-4">
              <Link href="/" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <Home className="h-4 w-4" />
                首页
              </Link>
              <Link href="/news" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <MessageSquare className="h-4 w-4" />
                AI资讯
              </Link>
              <Link href="/forum" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <MessageSquare className="h-4 w-4" />
                论坛
              </Link>
              <Link href="/lab" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <FlaskConical className="h-4 w-4" />
                AI实验室
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            {session ? (
              <>
                <Link href="/profile" className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">{session.user?.name || session.user?.email}</span>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => signOut()}
                  className="flex items-center gap-1"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">退出</span>
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="outline" size="sm">登录</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" variant="gradient">注册</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}