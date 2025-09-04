#!/bin/bash

# Vercel部署脚本
# 英语新闻日报系统

echo "🚀 开始部署到Vercel..."

# 检查是否安装了Vercel CLI
if ! command -v vercel &> /dev/null; then
    echo "📦 安装Vercel CLI..."
    npm install -g vercel
fi

# 设置环境变量
echo "⚙️ 配置环境变量..."
export NODE_ENV=production

# 构建前端项目
echo "🔨 构建前端项目..."
cd frontend
npm install
npm run build
cd ..

# 安装API依赖
echo "📦 安装API依赖..."
cd api
npm install
cd ..

# 部署到Vercel
echo "🌐 部署到Vercel..."
vercel --prod

echo "✅ 部署完成！"
echo "📋 请检查Vercel控制台获取部署URL"