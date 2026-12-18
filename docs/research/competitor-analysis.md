# 竞品全站研究与差异化分析报告（competitor-analysis）

> 调研日期：2026-12-18  
> 调研范围：5 个公开中文网络服务参考站（`jichangu.wiki`、`jichangnote.com`、`haiwaiwiki.com`、`fanqiangjichang.cc`、`jichangssr.vip`）  
> 调研方式：实际访问首页、`robots.txt`、`sitemap.xml` 及遍历全部 Sitemap 公开页面（全部返回 HTTP 200，无 403/Cloudflare 阻断）。

## 一、调研样本总览

| 竞品域名 | 定位角色 | 首页状态 | robots.txt | Sitemap URL 数 | 实际抓取 200 页面 | 首页 Title |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `jichangu.wiki` | 核心参考（百科型大库） | 200 | 200 | 126 | 126/126 | 机场推荐 2026：15 家好用的机场（从 34 家里挑），按预算和用途选（12 月更新）｜机场U百科 |
| `jichangnote.com` | 核心参考（实测笔记型） | 200 | 200 | 60 | 60/60 | 2026机场推荐：25家机场实测与选购指南｜机场笔记 |
| `haiwaiwiki.com` | 核心参考（Wiki 知识库型） | 200 | 200 | 105 | 105/105 | HaiwaiWiki 海外Wiki — 机场与海外网络工具中文知识库 |
| `fanqiangjichang.cc` | 品牌资料参考（12 品牌矩阵） | 200 | 200 | 48 | 48/48 | 2026年12月机场推荐与排行榜：12家机场品牌评测、套餐价格对比与选购指南 | 墙外机场 |
| `jichangssr.vip` | 品牌资料参考（深度科普+评测） | 200 | 200 | 104 | 104/104 | 机场推荐与机场排行榜 - 稳定机场、靠谱机场及深度评测 | 机场SSR |

## 二、各竞品核心特征与信息架构拆解

### 1. jichangu.wiki（机场U百科）
- **规模与结构**：Sitemap 共收录 126 个页面，覆盖 `/ceping/`（35 篇品牌评测）、`/tuijian/`（15 篇场景/价格推荐）、`/baike/`（12 篇网络百科）、`/kehuduan/`（9 篇客户端）、`/jiaocheng/`（9 篇教程）、`/paicha/`（9 篇故障排查）、`/bikeng/`（9 篇避坑）、`/ai/`（8 篇 AI 专题）、`/duibi/`（4 篇对比）及 `/paihang/`、`/pianyi/`、`/tizi/`、`/jichangku/`、`/youhuima/`。
- **SEO 亮点**：URL 采用拼音目录，长尾意图切分极细（如 `/pianyi/`、`/tizi/`、`/youhuima/` 独立承接），标题普遍带有年份与月份更新标记。
- **可借鉴点与不足**：目录结构清晰、内链密集；但页面数量多后存在部分列表页同质化风险。

### 2. jichangnote.com（机场笔记）
- **规模与结构**：Sitemap 共 60 个页面，以 `/reviews/`（26 篇）、`/guides/`（16 篇）、`/scenarios/`（6 篇）、`/recommendations/`（2 篇）以及信任合规页（`/about/`、`/methodology/`、`/editorial-policy/`、`/affiliate-disclosure/`、`/privacy/`、`/terms/`）为核心。
- **SEO 亮点**：E-E-A-T 信任页面体系非常完整（方法论、编辑规范、推广披露独立成页），适合 Google/Bing 质量评估。

### 3. haiwaiwiki.com（海外Wiki）
- **规模与结构**：Sitemap 共 105 个页面，涵盖 `/brands/`（42 篇）、`/airport/`（14 篇）、`/protocol/`（13 篇）、`/tutorial/`（13 篇）、`/tools/`（7 篇）、`/risk/`（5 篇）、`/free-nodes/`（4 篇）及 `/directory/`。
- **SEO 亮点**：协议专题（`/protocol/`）与风险提示（`/risk/`）极其扎实，技术解释面向新手友好。

### 4. fanqiangjichang.cc（墙外机场）
- **规模与结构**：Sitemap 共 48 个页面，聚焦 12 家品牌（`/brands/` 13 页）、`/ranking/`（6 个细分榜单：综合、便宜、性价比、稳定、月付、年付）、`/knowledge/`（10 篇）、`/guides/`（5 篇）、`/plans/`（套餐对比）、`/faq/`、`/search/`。
- **品牌资料价值**：收录了完整 12 家品牌（边缘节点、极连云、光年梯、速界、快狸、可信云、云界线、大佬云、环球梯、闪电鼠、榴莲云、神行加速）的 Logo、套餐表、优惠码线索与线路说明。

### 5. jichangssr.vip（机场SSR）
- **规模与结构**：Sitemap 共 104 个页面，其中 `/knowledge/` 达 61 篇、`/airports/` 13 篇、`/articles/` 8 篇，具备 `/clients/`、`/protocols/`、`/diagnostics/` 等技术专题，并明确标注“第三方参考 / 待独立实测核验（不编造数字）”。

## 三、梯子TOP榜（tizitoprangk.blog）Site DNA 与差异化策略

1. **关键词赛道差异化**：多数竞品主攻“机场推荐/机场评测”，本站以**“梯子推荐 / 梯子排行榜 / 梯子TOP榜”**为核心主轴，同时承接“机场推荐/科学上网”相关语义，避免在同质化标题模板中内卷。
2. **视觉与交互差异化**：摒弃传统博客列表页，采用**浅色未来科技 × 4D 数字排行榜展馆**（主背景 `#F4F8FC`、卡片 `#FFFFFF`、科技蓝 `#397DEB`、冰川蓝 `#A9D9FF`、香槟金冠军舞台），首页首屏即呈现立体排行榜舞台与唯一主推品牌「边缘节点」展示台。
3. **真实数据与核验透明度**：严格区分“本站商业展示顺序”“参考网站线索”与“已核验官方资料”，未核实参数一律标注`资料待核验`，绝不伪造延迟/丢包/测速曲线。
4. **工具型实用价值**：内置真实数据驱动的**全站 Pagefind 搜索、多条件品牌筛选、套餐对比、流量单价计算器、月付/年付折算工具、150+ 独立意图 FAQ 检索**，提升停留时长与决策效率。