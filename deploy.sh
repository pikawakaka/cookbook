#!/bin/bash

# 部署到 Gitee Pages 脚本

echo "开始构建..."
npm run build

echo "创建 gitee-pages 分支..."
git checkout -b gitee-pages 2>/dev/null || git checkout gitee-pages

echo "添加 dist 文件..."
git add dist -f
git commit -m "Deploy to Gitee Pages" 2>/dev/null || echo "没有新内容需要提交"

echo "推送到 Gitee..."
git push gitee gitee-pages -f

echo "切回 master 分支..."
git checkout master

echo "部署完成！请在 Gitee 仓库的服务 -> Gitee Pages 中启动 Pages 服务"
