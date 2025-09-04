# 英语新闻日报系统 - Vercel 部署说明

## 🚀 部署信息

**部署平台**: Vercel  
**部署URL**: https://traeenglish-news-daily-webfc8k-brianxiadongs-projects.vercel.app  
**部署状态**: ✅ 成功部署

## 📋 项目结构

```
├── frontend/          # React前端应用
│   ├── src/
│   ├── dist/          # 构建输出目录
│   └── package.json
├── api/               # Vercel Serverless Functions
│   ├── _utils.ts      # 共享工具函数
│   ├── health.ts      # 健康检查API
│   ├── dates.ts       # 获取可用日期API
│   ├── news/[date].ts # 获取新闻内容API
│   └── package.json
├── vercel.json        # Vercel配置文件
└── deploy.sh          # 部署脚本
```

## 🔧 配置说明

### Vercel 配置 (vercel.json)
- 前端: 静态文件托管，使用 `@vercel/static-build`
- 后端: Serverless Functions，使用 `@vercel/node`
- API路由: `/api/*` 重写到对应的函数

### 环境变量
- `NODE_ENV`: production
- `VITE_API_BASE_URL`: /api (生产环境)

## 🌐 API 端点

- `GET /api/health` - 健康检查
- `GET /api/dates` - 获取可用日期列表
- `GET /api/news/:date` - 获取指定日期的新闻内容

## 📱 功能特性

- ✅ 日期选择和导航
- ✅ 音频播放功能
- ✅ 英中文对照显示
- ✅ 收藏功能
- ✅ 搜索功能
- ✅ 学习统计
- ✅ 响应式设计

## 🔄 重新部署

### 方法1: 使用部署脚本
```bash
./deploy.sh
```

### 方法2: 手动部署
```bash
# 构建前端
cd frontend
npm run build
cd ..

# 部署到Vercel
npx vercel --prod
```

## 🛠️ 本地开发

### 前端开发
```bash
cd frontend
npm install
npm run dev
```

### 后端开发
```bash
cd backend
npm install
npm run dev
```

## 📊 监控和日志

- Vercel控制台: https://vercel.com/dashboard
- 函数日志: 在Vercel控制台的Functions标签页查看
- 部署日志: 在Vercel控制台的Deployments标签页查看

## 🔒 安全配置

- CORS已配置允许跨域请求
- API限流通过Vercel自动处理
- 环境变量安全存储在Vercel平台

## 📞 技术支持

如遇到问题，请检查：
1. Vercel控制台的部署日志
2. 浏览器开发者工具的网络和控制台
3. API端点的响应状态

---

**最后更新**: 2025-01-24  
**版本**: 1.0.0