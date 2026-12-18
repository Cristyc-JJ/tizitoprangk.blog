# 梯子TOP榜 V6.0 构建与自动化测试报告（v6-build-test）

- `npm.cmd run check`（`tsc --noEmit`）：**PASS**（0 错误）
- `npm.cmd run build`（VitePress + `post-build.mjs` + Pagefind）：**PASS**（`128` 页 + `404.html` 共 `129` HTML，Pagefind 索引 `128` 页 / `77,080` 词）
- `npm.cmd run audit`（`scripts/audit-all.mjs`）：**PASS**（`missingLogos: []`、`affiliateUrlsMissing: []`、`brokenInternalLinks: []`、`thinPages: []`、`missingSeo: []`、`pagefindOk: true`、`robotsOk: true`、`rssOk: true`、`htaccessOk: true`）
- `node scripts/v6-audit-links-seo.mjs`：**PASS**（`brokenCount: 0`、`orphanCount: 0`）
- `node scripts/scan-html-tables.mjs`：**PASS**（`htmlIssues: []`、`distRawTags: []`）
