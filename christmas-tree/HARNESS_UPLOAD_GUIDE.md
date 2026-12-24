# DeepSeek Harness 上传说明

上传目标：把本目录内的文件同步到已经连接的 GitHub 仓库根目录，并保留全部子目录结构。

## 可直接发送给 DeepSeek Harness 的指令

```text
请把当前这个 github-upload 目录中的全部文件上传到已连接的 GitHub 仓库根目录，保持目录结构不变，包括隐藏文件 .nojekyll 和 .gitignore。

要求：
1. 仓库根目录必须出现 index.html，而不是再多套一层 github-upload 文件夹。
2. 必须保留 css/、js/、experiences/starlit/、experiences/aurora/ 的相对路径。
3. 不要上传 node_modules、备份目录、serve.mjs 或其他未包含在本目录中的开发文件。
4. 如果仓库已有无关文件，请先保留它们；只有在出现路径冲突且属于旧版圣诞树文件时才进行替换。
5. 提交信息建议使用：Deploy interactive Christmas tree site。
6. 如果仓库权限允许，请启用 GitHub Pages：main 分支，/ (root) 目录，Deploy from a branch。
7. 完成后请报告：commit SHA、推送结果、GitHub Pages 状态和预计访问地址。
8. 上传完成后，在仓库根目录运行 `sha256sum -c UPLOAD_CHECKSUMS.sha256`；如果环境没有 sha256sum，可跳过此项并在结果中说明。
```

## 上传后必须检查

- 仓库根目录存在 `index.html`
- 仓库根目录存在隐藏文件 `.nojekyll`
- `experiences/starlit/vendor/three/` 没有被遗漏或重命名
- `experiences/aurora/assets/` 没有被遗漏或重命名
- GitHub Pages 使用的是 `main` 分支和 `/ (root)`
- 页面地址以 `/` 结尾
- `sha256sum -c UPLOAD_CHECKSUMS.sha256` 全部显示 `OK`

如果 GitHub Pages 显示 404，请先确认部署来源是 `main / (root)`，再等待 2–5 分钟并刷新。

## 如果这个仓库已经放了别的网站

如果仓库根目录已经有其他项目的 `index.html`，不要直接覆盖。可以把这个发布目录整体放到仓库的独立子目录，例如 `christmas-tree/`，然后在指令中补充：

```text
目标仓库已有其他网站。请不要改动仓库根目录现有文件，把 github-upload 的全部内容上传到新的 christmas-tree/ 子目录，并把仓库现有的 GitHub Pages 配置保持原样。
```

完成后访问：

```text
https://<GitHub 用户名>.github.io/<仓库名>/christmas-tree/
```

页面全部使用相对路径，在这个子目录下也能正常运行。更推荐为圣诞树单独新建一个仓库，避免覆盖现有站点。
