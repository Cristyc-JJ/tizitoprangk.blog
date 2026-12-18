# V5.0 HTML 渲染修复报告（html-render-audit）

- **发现问题**：整改前 `docs/index.md` 中 `<section>` 内部存在 4 空格缩进的 `<div class="matrix-grid">`，被 Markdown-it 解析为 `<pre><code>` 并在首页暴露 HTML 源码。
- **修复措施**：将首页矩阵区块抽离为 `HomePortalSections.vue`，清空 `docs/index.md` 内所有缩进 HTML。
- **复检结果**：运行 `node scripts/scan-html-tables.mjs` 扫描全部 `83` 个 Markdown 文件与 `84` 个构建后 HTML 文件，`htmlIssues: []`、`distRawTags: []`；浏览器实测首页 `preCodeCount: 0`。
