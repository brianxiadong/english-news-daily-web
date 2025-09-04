#!/bin/bash

# 环境变量设置脚本
# 英语新闻日报系统 - Vercel部署

echo "⚙️ 设置Vercel环境变量..."

# 检查是否已登录Vercel
if ! vercel whoami &> /dev/null; then
    echo "🔐 请先登录Vercel..."
    vercel login
fi

# 设置生产环境变量
echo "📝 设置生产环境变量..."

# GitHub相关环境变量（如果需要）
read -p "请输入GitHub Token (可选，用于提高API限制): " GITHUB_TOKEN
if [ ! -z "$GITHUB_TOKEN" ]; then
    vercel env add GITHUB_TOKEN production <<< "$GITHUB_TOKEN"
    echo "✅ GITHUB_TOKEN 已设置"
fi

# 设置Node.js版本
vercel env add NODE_VERSION production <<< "18.x"
echo "✅ NODE_VERSION 已设置为 18.x"

# 设置API基础URL
vercel env add VITE_API_BASE_URL production <<< "/api"
echo "✅ VITE_API_BASE_URL 已设置为 /api"

echo "🎉 环境变量设置完成！"
echo "💡 提示：你可以在Vercel控制台中查看和管理环境变量"