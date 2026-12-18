# V5.0 三栏门户布局重构报告（layout-refactor）

- **重构架构**：`ThreeColumnLayout.vue` + `LeftSidebar.vue` + `RightSidebar.vue` + `MobileDrawer.vue` + `ReadingProgress.vue` + `BackToTop.vue`
- **设计体系**：`LIGHT ORBIT / 轻量星际天梯`（`docs/.vitepress/theme/tokens.css`），采用珍珠白/冰川白背景（`#F8FAFC` / `#F1F5F9`）、纯白内容卡（`#FFFFFF`）、电光紫主色（`#6D28D9`）与冰蓝辅助色（`#38BDF8`）。
- **三栏实测尺寸（1440×900）**：左侧门户导航 `236px` + 中间主内容 `845px` + 右侧场景辅助栏 `256px`，三栏并存且 `overflow: false`。
- **右侧动态切换**：按 `home` / `ranking` / `brand` / `tool` / `article` 自动切换 `FeaturedBrandPanel`、`ArticleTOC`、`PopularTopics`、`LatestUpdates`、`RelatedArticles` 与榜单规则卡。
