# Aoyama-mantan · Blossom Personal Site (Material 3 Expressive Edition)

零框架现代繁花个人网站与数字归档系统 —— 融合 **Material Design 3 / M3 Expressive** 语义化色彩阶梯（4 套花卉动态取色主题：`rosa` / `cosmos` / `azure` / `violet` 与昼夜自适应）、物理弹簧动效、版画玫瑰（*Rosa*）与多色波斯菊（*Cosmos*）无枝茎漫舞画布。

## 目录结构

```text
├── config/site.json              # 个人信息、时间线、项目展板与状态配置
├── content/posts/                # Markdown 文章目录（_ 开头或 draft: true 自动跳过）
├── src/
│   ├── styles/                   # 模块化 CSS（tokens / base / components）
│   ├── scripts/                  # 模块化 ES Scripts（theme / backdrop / motion / main）
│   └── templates/                # 首页与文章阅读页 HTML 模板
├── scripts/build.py              # 静态构建脚本（输出至 dist/，支持站内 .md 互链改写）
└── .github/workflows/deploy.yml  # GitHub Pages 官方 Actions 自动部署
```

## 本地预览

```bash
pip install -r scripts/requirements.txt
python scripts/build.py
python -m http.server 8000 --directory dist
```

## 部署到 GitHub Pages

1. 将本仓库推送到 GitHub（默认分支 `main`）。
2. 在仓库 **Settings → Pages → Build and deployment** 中将 Source 设为 **GitHub Actions**。
3. 每次推送到 `main` 分支时，Workflow 会自动构建 `dist/` 并部署上线，不会在仓库里产生多余的机器人提交记录。
