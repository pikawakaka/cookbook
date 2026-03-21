# 部署到 Gitee Pages 脚本 (Windows PowerShell)

Write-Host "开始构建..." -ForegroundColor Green
npm run build

Write-Host "创建 gitee-pages 分支..." -ForegroundColor Green
git checkout -b gitee-pages 2>$null
git checkout gitee-pages 2>$null

Write-Host "添加 dist 文件..." -ForegroundColor Green
git add dist -f
git commit -m "Deploy to Gitee Pages" 2>$null

Write-Host "推送到 Gitee..." -ForegroundColor Green
git push gitee gitee-pages -f

Write-Host "切回 master 分支..." -ForegroundColor Green
git checkout master

Write-Host "部署完成！" -ForegroundColor Green
Write-Host "请在 Gitee 仓库的服务 -> Gitee Pages 中启动 Pages 服务" -ForegroundColor Yellow
