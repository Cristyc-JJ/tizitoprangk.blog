# 梯子TOP榜 V6.0 全站 SEO 与内容资产审计报告（v6-seo-audit）

- **审计日期**：`2026-12-18`
- **扫描范围**：`113` 个 Markdown 源文件、`84`+ 构建后 HTML 页面、全站 `sitemap.xml`、`robots.txt`、`canonical`、`JSON-LD` 与内链结构。

## 一、技术 SEO 现状（已就绪项）
1. **Sitemap 与 Robots**：`vitepress` 自动生成 `sitemap.xml`，`scripts/post-build.mjs` 根据 `VITE_ALLOW_INDEX` 生成 `robots.txt`（开发预览默认 `Disallow: /` 保护）。
2. **Canonical 与 OpenGraph**：`docs/.vitepress/config.ts` 的 `transformPageData` 为每个页面注入独立 `<link rel="canonical">`、`og:title`、`og:description`、`og:url`。
3. **JSON-LD 结构化数据**：已覆盖 `Organization`、`WebSite`、`ItemList`（榜单页）与 `Article`（内容页）；需在 V6.0 中补全 `BreadcrumbList` 与 `FAQPage`（仅用于 `/faq/` 等适用页面）。
4. **HTML 渲染洁净度**：`scripts/scan-html-tables.mjs` 验证全站零裸露/转义 HTML 源码。

## 二、待补强核心短板（V6.0 整改重点）
1. **正文深度不均**：113 篇文章中约 44 篇已达 `>= 5,000` 有效汉字（`recommend/`、`tutorials/`、`troubleshooting/` 与 13 篇线路百科），但 **12 家品牌深度评测、8 篇协议/分流百科、8 篇选购指南、14 篇场景专题** 仍处于 `130–3,800` 字区间，急需深度扩充。
2. **故障排查与工具入口未接入主导航**：`docs/troubleshooting/` 已建 16 篇深度排障文章，但尚未接入顶部导航栏与知识图谱；同时缺少交互式「梯子选购助手」与「网络知识图谱」功能模块。
3. **主题集群内链闭环**：需在每篇深度文章中建立“所属分类 → 上游支柱 → 前置知识 → 至少 3 篇延伸文章 → 排障/客户端教程 → 品牌/计算器”的完整内链网，并输出 `v6-internal-link-map.csv`。
