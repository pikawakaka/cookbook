# 部署到 Gitee Pages

## 方式一：手动部署

```bash
# 1. 安装依赖
npm install

# 2. 构建项目
npm run build

# 3. 添加 gitee-pages 分支（只执行一次）
git checkout -b gitee-pages

# 4. 删除不需要的文件
git clean -fd

# 5. 推送 dist 目录内容到 gitee-pages 分支
git add dist -f
git commit -m "Deploy to Gitee Pages"

# 6. 推送到 Gitee
git push gitee gitee-pages -f

# 7. 切回主分支
git checkout master
```

## 方式二：使用 Gitee Pages

1. 登录 Gitee 进入 cookbook 仓库
2. 进入 **服务** → **Gitee Pages**
3. 选择 **gh-pages** 分支（或 master 分支）
4. 点击 **启动** 按钮
5. 访问生成的 URL

## 注意

- Gitee Pages 免费版需要手动更新部署
- 首次部署后，每次更新需要重新构建并推送
