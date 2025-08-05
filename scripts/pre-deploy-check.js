#!/usr/bin/env node

console.log('🔍 运行部署前检查...\n');

let hasErrors = false;

// 检查必需的环境变量
const requiredEnvVars = [
  'DASHSCOPE_API_KEY',
  'ALIBABA_TONGYI_API_KEY',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL',
  'DATABASE_URL'
];

console.log('📋 检查环境变量:');
requiredEnvVars.forEach(varName => {
  if (process.env[varName]) {
    console.log(`✅ ${varName}: 已设置`);
  } else {
    console.log(`❌ ${varName}: 未设置`);
    hasErrors = true;
  }
});

// 检查 Node.js 版本
console.log('\n📦 检查 Node.js 版本:');
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.split('.')[0].substring(1));
if (majorVersion >= 18) {
  console.log(`✅ Node.js ${nodeVersion} (需要 18+)`);
} else {
  console.log(`❌ Node.js ${nodeVersion} (需要 18+)`);
  hasErrors = true;
}

// 检查必需的文件
console.log('\n📂 检查必需文件:');
const fs = require('fs');
const requiredFiles = [
  'package.json',
  'next.config.mjs',
  'prisma/schema.prisma',
  'src/app/layout.tsx',
  'src/lib/auth.ts'
];

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file}: 存在`);
  } else {
    console.log(`❌ ${file}: 缺失`);
    hasErrors = true;
  }
});

// 检查 Prisma
console.log('\n🗄️  检查 Prisma:');
try {
  require('@prisma/client');
  console.log('✅ Prisma Client 已安装');
} catch (e) {
  console.log('❌ Prisma Client 未安装 - 运行 npm install');
  hasErrors = true;
}

// 总结
console.log('\n' + '='.repeat(50));
if (hasErrors) {
  console.log('❌ 部署检查失败！请修复以上问题后再部署。');
  process.exit(1);
} else {
  console.log('✅ 所有检查通过！可以安全部署到 Vercel。');
  console.log('\n下一步:');
  console.log('1. git push 到 GitHub');
  console.log('2. 在 Vercel 导入项目');
  console.log('3. 配置环境变量');
  console.log('4. 部署！');
}