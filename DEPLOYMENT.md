# 部署到 Vercel 详细指南

## 前置准备

1. **GitHub 账号**: 确保代码已推送到 GitHub
2. **Vercel 账号**: 访问 https://vercel.com 注册账号
3. **阿里云百炼 API Key**: 已在 `.env.local` 中配置

## 步骤 1: 准备代码仓库

```bash
# 初始化 Git（如果还没有）
git init

# 添加所有文件
git add .

# 提交代码
git commit -m "Initial commit: AI Outfit Try-On application"

# 添加远程仓库（替换为您的仓库地址）
git remote add origin https://github.com/YOUR_USERNAME/aitryon.git

# 推送到 GitHub
git push -u origin main
```

## 步骤 2: 在 Vercel 导入项目

1. 访问 https://vercel.com/new
2. 点击 "Import Git Repository"
3. 连接您的 GitHub 账号
4. 选择 `aitryon` 仓库
5. 点击 "Import"

## 步骤 3: 配置环境变量

在 Vercel 项目设置中添加以下环境变量：

```
DASHSCOPE_API_KEY=sk-b513f7401850443fbb18b095868f81ea
ALIBABA_TONGYI_API_KEY=sk-5354ea96c69b44ed96705e8e446f84f9
NEXTAUTH_URL=https://your-app-name.vercel.app
NEXTAUTH_SECRET=生成一个强密码（使用 openssl rand -base64 32）
```

生成 NEXTAUTH_SECRET:
```bash
openssl rand -base64 32
```

## 步骤 4: 配置 Vercel PostgreSQL

1. 在 Vercel 项目中，点击 "Storage" 标签
2. 点击 "Create Database"
3. 选择 "Postgres"
4. 选择区域（建议选择离您最近的）
5. 点击 "Create"
6. 数据库创建后，`DATABASE_URL` 会自动添加到环境变量

## 步骤 5: 配置 Vercel Blob Storage

1. 在 Storage 标签中
2. 点击 "Create New" → "Blob"
3. 命名您的 Blob 存储
4. 点击 "Create"
5. `BLOB_READ_WRITE_TOKEN` 会自动添加到环境变量

## 步骤 6: 部署应用

1. 回到项目主页
2. 点击 "Deploy"
3. Vercel 会自动运行构建命令
4. 等待部署完成（约2-3分钟）

## 步骤 7: 初始化数据库

部署成功后，需要初始化数据库：

### 方法 1: 使用 Vercel CLI（推荐）

```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录
vercel login

# 链接项目
vercel link

# 拉取环境变量
vercel env pull .env.production.local

# 运行数据库推送
npm run db:push

# 运行种子数据
npm run db:seed
```

### 方法 2: 手动配置

1. 从 Vercel 项目设置复制 `DATABASE_URL`
2. 在本地创建 `.env.production.local`
3. 运行：
```bash
NODE_ENV=production npm run db:push
NODE_ENV=production npm run db:seed
```

## 步骤 8: 验证部署

1. 访问您的应用 URL: `https://your-app-name.vercel.app`
2. 测试页面: `https://your-app-name.vercel.app/test`
3. 检查以下功能：
   - 首页正常显示
   - 可以注册/登录
   - 可以上传图片
   - AI 试衣功能正常

## 故障排除

### 1. 数据库连接失败

- 检查 `DATABASE_URL` 是否正确配置
- 确保运行了 `db:push` 命令
- 查看 Vercel 函数日志

### 2. 图片上传失败

- 检查 Blob Storage 是否正确配置
- 确认 `BLOB_READ_WRITE_TOKEN` 存在
- 检查图片大小限制

### 3. AI API 调用失败

- 验证 API Key 是否正确
- 检查 API 配额
- 查看错误日志

### 4. 构建失败

- 检查 Node.js 版本（需要 18+）
- 查看构建日志
- 确保所有依赖都已安装

## 生产环境检查清单

- [ ] 所有环境变量已配置
- [ ] 数据库已初始化
- [ ] Blob Storage 已启用
- [ ] HTTPS 正常工作
- [ ] 认证功能正常
- [ ] AI API 调用成功
- [ ] 图片上传/下载正常
- [ ] 错误处理正常

## 监控和维护

1. **查看日志**: Vercel Dashboard → Functions → Logs
2. **监控使用量**: Vercel Dashboard → Usage
3. **数据库管理**: Vercel Dashboard → Storage → Data
4. **API 使用量**: 阿里云控制台查看

## 域名配置（可选）

1. 在 Vercel 项目设置中点击 "Domains"
2. 添加您的自定义域名
3. 按照提示配置 DNS
4. 更新 `NEXTAUTH_URL` 为新域名

## 成功！

恭喜您，AI试衣应用已成功部署到 Vercel！

访问您的应用：https://your-app-name.vercel.app