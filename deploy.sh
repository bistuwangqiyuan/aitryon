#!/bin/bash

echo "🚀 开始部署 AI试衣应用到 Vercel"
echo ""

# 检查 Git 状态
echo "📌 检查 Git 状态..."
if [ ! -d .git ]; then
    echo "初始化 Git 仓库..."
    git init
    git add .
    git commit -m "Initial commit: AI Outfit Try-On application"
fi

# 提示用户操作
echo ""
echo "✅ 代码已准备就绪！"
echo ""
echo "📋 接下来请按以下步骤操作："
echo ""
echo "1️⃣  推送代码到 GitHub:"
echo "   git remote add origin https://github.com/YOUR_USERNAME/aitryon.git"
echo "   git push -u origin main"
echo ""
echo "2️⃣  访问 Vercel 并导入项目:"
echo "   https://vercel.com/new"
echo ""
echo "3️⃣  在 Vercel 中配置以下环境变量:"
echo "   - DASHSCOPE_API_KEY = sk-b513f7401850443fbb18b095868f81ea"
echo "   - ALIBABA_TONGYI_API_KEY = sk-5354ea96c69b44ed96705e8e446f84f9"
echo "   - NEXTAUTH_SECRET = (使用 'openssl rand -base64 32' 生成)"
echo "   - NEXTAUTH_URL = https://your-app.vercel.app"
echo ""
echo "4️⃣  Vercel 会自动创建数据库，部署完成后运行:"
echo "   vercel env pull"
echo "   npm run db:push"
echo "   npm run db:seed"
echo ""
echo "🎉 完成！您的 AI试衣应用就部署成功了！"