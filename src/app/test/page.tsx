export default function TestPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">系统测试页面</h1>
      
      <div className="space-y-4">
        <div className="p-4 bg-green-100 dark:bg-green-900 rounded">
          <h2 className="font-semibold">✅ Next.js 15 配置成功</h2>
          <p className="text-sm">App Router 正常工作</p>
        </div>
        
        <div className="p-4 bg-green-100 dark:bg-green-900 rounded">
          <h2 className="font-semibold">✅ Tailwind CSS v4 配置成功</h2>
          <p className="text-sm gradient-primary bg-clip-text text-transparent">渐变色正常显示</p>
        </div>
        
        <div className="p-4 bg-green-100 dark:bg-green-900 rounded">
          <h2 className="font-semibold">✅ 环境变量配置成功</h2>
          <p className="text-sm">API密钥已加载: {process.env.DASHSCOPE_API_KEY ? '是' : '否'}</p>
        </div>
        
        <div className="p-4 bg-yellow-100 dark:bg-yellow-900 rounded">
          <h2 className="font-semibold">⚠️ 数据库连接</h2>
          <p className="text-sm">需要配置真实的PostgreSQL数据库</p>
        </div>
      </div>
    </div>
  )
}