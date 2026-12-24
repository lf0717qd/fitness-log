# Grand Luxury Tree

一个为手机浏览设计的 3D 粒子圣诞树页面，包含五套可手动切换的视觉风格。

## 在线功能

- A「暖金流星」
- B「极光秘境」
- C「冰晶白雪」
- D「赛博霓虹」
- E「银河杉树」

五套风格都使用本地资源，不依赖摄像头。主题只会在访问者点击“切换风格”后变化，不会自动轮播。切换时使用淡入淡出、轻微虚化和柔光过渡。

页面底部提供“聚成树”和“散开”两个按钮。“银河杉树”还支持触屏旋转、缩放、烟花与聚散效果。

## GitHub Pages 部署

本目录本身就是一个可以直接发布的静态站点，无需安装依赖、构建或启动后端。

1. 将本目录内的所有文件上传到仓库根目录。
2. 确认仓库根目录存在 `index.html` 和隐藏文件 `.nojekyll`。
3. 打开仓库的 **Settings → Pages**。
4. 在 **Build and deployment** 中选择 **Deploy from a branch**。
5. 分支选择 `main`，目录选择 `/ (root)`，然后保存。
6. 等待 GitHub Pages 完成部署。

部署地址通常为：

```text
https://<GitHub 用户名>.github.io/<仓库名>/
```

如果仓库名是 `<用户名>.github.io`，地址则为：

```text
https://<用户名>.github.io/
```

## 目录结构

```text
.
├── .nojekyll
├── index.html
├── favicon.svg
├── css/
│   └── showcase.css
├── js/
│   └── showcase.js
└── experiences/
    ├── starlit/       # A–D：暖金、极光、冰晶、赛博
    └── aurora/        # E：银河杉树
```

不要改变 `experiences/` 内各目录的相对位置。页面通过相对路径加载这些资源，因此放在 GitHub Pages 的仓库子路径下也可以正常运行。

## 本地预览

ES Module 不能直接通过 `file://` 正常运行。在本目录打开终端后运行：

```bash
python -m http.server 8080
```

然后访问：

```text
http://localhost:8080/
```

## 说明

- 这是纯前端静态站点，不需要 Node.js、npm、数据库或 API 服务。
- 页面不使用摄像头、照片上传或图片保存功能。
- GitHub Pages 默认对公开仓库免费；私有仓库是否可发布 Pages 取决于 GitHub 账户方案。
- 第三方项目来源和许可证见 `THIRD_PARTY_NOTICES.md`。
