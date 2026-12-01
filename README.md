# 暴走打工人 Angry Worker

原创横版 2.5D 动作清关 + 肉鸽强化手机网页游戏（基于 **Phaser 3 + TypeScript + Vite** 打造）。

## 本地开发与手机真机调试

```bash
npm install
npm run dev
```

启动后终端会打印类似 `http://192.168.x.x:5173` 的局域网地址：
- **电脑测试**：直接打开 `http://localhost:5173`（`WASD` 移动、`Shift` 跑、`J` 轻拳/踩踏、`K` 重击/抓投/Ctrl+Z、`L` 闪避、`Space` 破防大招）。
- **手机测试**：手机和电脑连同一 Wi-Fi，用手机浏览器打开局域网地址并横屏游玩即可。

## 部署到 GitHub Pages 给朋友玩

1. 在 GitHub 上新建一个仓库（例如 `angry-worker`），推送代码到 `main` 分支：
   ```bash
   git add .
   git commit -m "feat: initial angry worker playable prototype"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```
2. 进入 GitHub 仓库的 **Settings → Pages**，将 **Source** 改为 **GitHub Actions**。
3. `.github/workflows/deploy.yml` 会自动打包并发布到 `https://<你的用户名>.github.io/<仓库名>/`。
