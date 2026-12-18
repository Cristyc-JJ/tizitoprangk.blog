# V5.0 全站表格系统重构报告（table-audit）

- **核心组件**：重构 `PackageTable.vue` 与 `PriceCompare.vue`，并统一 `custom.css` 中 `.vp-doc table` 样式。
- **桌面端实测（`/brands/bianyuanjiedian`）**：表头行高统一 `49px`，价格列最小宽 `74px`、`white-space: nowrap`，说明列 `min-width: 220px` 合理换行，零竖排挤字。
- **移动端适配（`<= 768px`）**：`PackageTable.vue` 自动切换为卡片化套餐视图（`.rdt-mobile-cards`），`PriceCompare.vue` 与 Markdown 表格置于独立横向滚动容器，页面级 `overflow: false`。
