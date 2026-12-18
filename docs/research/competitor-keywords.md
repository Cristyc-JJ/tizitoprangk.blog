# 竞品关键词分布数据库（competitor-keywords）

> 提取自 5 个竞品实际抓取页面的 Title、H1 与 URL 主题词。

## 一、高频核心词簇与搜索意图分类

| 意图分类 | 代表关键词 | 竞品覆盖情况 | 本站策略 |
| :--- | :--- | :--- | :--- |
| 商业总榜词 | 梯子推荐、梯子排行榜、2026梯子推荐、2027梯子推荐、梯子排名、机场推荐、机场排行榜 | 5 站均以首页/总榜承接 | 首页承接“2026-2027 梯子推荐排行榜”，`/recommend/` 与 `/ranking/` 分层承接 |
| 价格与稳定性修饰词 | 稳定梯子、便宜梯子、高速梯子、高性价比梯子、月付梯子、年付梯子、专线梯子 | `jichangu.wiki` 与 `fanqiangjichang.cc` 拆分为独立榜单页 | `/recommend/` 与 `/ranking/` 一一对应独立专题页，避免同词内耗 |
| 品牌词 | 边缘节点、极连云、光年梯、速界、快狸、可信云、云界线、大佬云、环球梯、闪电鼠、榴莲云、神行加速 | `fanqiangjichang.cc` 与 `jichangssr.vip` 覆盖较全 | `/brands/<slug>/` 一品牌一主页面，边缘节点配备万字级深度专题 |
| 场景与 AI 词 | ChatGPT梯子、Gemini梯子、Claude梯子、Netflix梯子、Disney+、海外办公、手机梯子、电脑梯子 | `jichangu.wiki`、`/scenarios/`、`/ai/` 有专题 | `/scenarios/<slug>/` 覆盖全部 14 个核心场景与设备端 |
| 新手与决策指南 | 梯子是什么、梯子哪个好用、梯子和机场区别、梯子怎么选、付费梯子和免费梯子区别 | `haiwaiwiki.com` 与 `jichangnote.com` 指南较深 | `/guides/<slug>/` 独立深度科普，避免薄内容 |
| 客户端与协议词 | Clash Verge Rev、Mihomo、Shadowrocket、v2rayN、sing-box、IEPL、IPLC、BGP、CN2 GIA、VLESS、Hysteria2 | `jichangssr.vip` 与 `haiwaiwiki.com` 覆盖广 | `/tutorials/` 与 `/knowledge/` 精准一题一页 |

## 二、竞品典型页面 Title 样本（实测抓取）

### jichangu.wiki
- `https://jichangu.wiki/pianyi/` — 便宜机场推荐 2026：月付 ¥6.58 起的 23 家低价机场（11 月更新） | 机场U百科
- `https://jichangu.wiki/tizi/` — 梯子推荐 2026：手机、电脑梯子怎么选，科学上网工具一次讲清 | 机场U百科
- `https://jichangu.wiki/` — 机场推荐 2026：15 家好用的机场（从 34 家里挑），按预算和用途选（12 月更新）｜机场U百科
- `https://jichangu.wiki/jichangku/` — 机场大全 2026：机场库，按价格、线路、标签筛选全部收录机场 | 机场U百科
- `https://jichangu.wiki/paihang/` — 机场排行榜 2026：34 家机场推荐排名与价格对比（12 月更新） | 机场U百科
- `https://jichangu.wiki/tuijian/` — 机场推荐清单 2026：34 家机场逐家简评、套餐与对比表（11 月更新） | 机场U百科
- `https://jichangu.wiki/duibi/` — 机场对比 2026：两家机场哪个好，放在一张表里看 | 机场U百科
- `https://jichangu.wiki/youhuima/` — 机场优惠码 2026：各家可用折扣码汇总（持续核对） | 机场U百科
- `https://jichangu.wiki/ceping/` — 机场测评 2026：每家一页，优缺点和适合谁写在最前面 | 机场U百科
- `https://jichangu.wiki/jiaocheng/` — 机场使用教程 2026：订阅导入、节点选择与代理模式 | 机场U百科

### jichangnote.com
- `https://jichangnote.com/reviews/` — 机场测评：速度、稳定性与流媒体实测｜机场笔记
- `https://jichangnote.com/` — 2026机场推荐：25家机场实测与选购指南｜机场笔记
- `https://jichangnote.com/recommendations/pay-as-you-go/` — 按量购买机场：不限时流量包价格对比｜机场笔记
- `https://jichangnote.com/compare/` — 机场对比：价格、速度、节点与解锁能力比较｜机场笔记
- `https://jichangnote.com/recommendations/` — 机场排行榜：性价比机场与便宜机场推荐排名｜机场笔记
- `https://jichangnote.com/guides/` — 机场使用教程：客户端配置、答疑与避坑指南｜机场笔记
- `https://jichangnote.com/about/` — 关于我们：本站做什么、不做什么与内容如何产生｜机场笔记
- `https://jichangnote.com/scenarios/` — 机场怎么选：按AI、流媒体与跨境需求选择｜机场笔记
- `https://jichangnote.com/methodology/` — 测试方法：测试环境、流程与九项评分口径｜机场笔记
- `https://jichangnote.com/editorial-policy/` — 编辑原则：内容独立、结论规范与勘误机制｜机场笔记

### haiwaiwiki.com
- `https://haiwaiwiki.com/about/editorial/` — 编辑规范:内容如何生产与核验 — HaiwaiWiki
- `https://haiwaiwiki.com/about/` — 关于 HaiwaiWiki — 编辑部与联系方式
- `https://haiwaiwiki.com/about/privacy/` — 隐私政策 — HaiwaiWiki
- `https://haiwaiwiki.com/` — HaiwaiWiki 海外Wiki — 机场与海外网络工具中文知识库
- `https://haiwaiwiki.com/about/disclaimer/` — 免责声明与 Affiliate 披露 — HaiwaiWiki
- `https://haiwaiwiki.com/airport/` — 机场推荐:怎么选一个适合自己的机场 — HaiwaiWiki
- `https://haiwaiwiki.com/airport/chatgpt/` — ChatGPT 机场推荐与节点选购：出口 IP 类型比测速更关键 — 海外Wiki
- `https://haiwaiwiki.com/airport/clash/` — Clash 机场推荐与选购技巧：先核实订阅格式兼容再挑线路 — 海外Wiki
- `https://haiwaiwiki.com/airport/cheap/` — 便宜机场推荐与性价比计算：算清每 GB 单价与低价背后的限制 — 海外Wiki
- `https://haiwaiwiki.com/airport/high-latency/` — 机场延迟高是什么原因？按本地、线路、节点与时段四层排查 — 海外Wiki

### fanqiangjichang.cc
- `https://fanqiangjichang.cc/ranking/cheap/` — 便宜机场推荐：明确月付低价档位与低价超售风险提示 | 墙外机场
- `https://fanqiangjichang.cc/ranking/` — 2026年12月机场排行榜与12家机场品牌汇总目录 | 墙外机场
- `https://fanqiangjichang.cc/recommend/` — 2026年12月机场推荐：12家机场品牌目录、快速对比表与深度评测 | 墙外机场
- `https://fanqiangjichang.cc/ranking/value/` — 性价比机场推荐：计入流量倍率后的单 GB 成本与稳定性平衡 | 墙外机场
- `https://fanqiangjichang.cc/` — 2026年12月机场推荐与排行榜：12家机场品牌评测、套餐价格对比与选购指南 | 墙外机场
- `https://fanqiangjichang.cc/ranking/stable/` — 稳定机场推荐：多线冗余、晚高峰抗拥堵与长期运维核验 | 墙外机场
- `https://fanqiangjichang.cc/plans/` — 2026年12月机场套餐与价格对比（月付 / 年付 / 不限时流量套餐） | 墙外机场
- `https://fanqiangjichang.cc/ranking/monthly/` — 月付机场推荐：支持明确按月付费、降低首次选购风险 | 墙外机场
- `https://fanqiangjichang.cc/ranking/dedicated/` — 专线机场推荐：IEPL / IPLC 跨境专线资料公开与适用分析 | 墙外机场
- `https://fanqiangjichang.cc/knowledge/` — 机场知识库：客户端教程、协议线路百科与故障排查 | 墙外机场

### jichangssr.vip
- `https://jichangssr.vip/about/` — 关于机场SSR - 机场推荐、品牌评测与网络技术知识平台
- `https://jichangssr.vip/airports/guangnianti/` — 光年梯（Lightyear）评测 - 套餐价格、全线 IPLC 专线与优惠码 - 机场SSR
- `https://jichangssr.vip/airports/` — 机场品牌目录｜基础设施、套餐与协议索引 - 机场SSR
- `https://jichangssr.vip/airports/huanqiuti/` — 环球梯（Huanqiuti）评测 - 套餐价格、BGP + 专线与优惠码 - 机场SSR
- `https://jichangssr.vip/` — 机场推荐与机场排行榜 - 稳定机场、靠谱机场及深度评测 | 机场SSR
- `https://jichangssr.vip/airports/dalaoyun/` — 大佬云（Dalaoyun）评测 - 套餐价格、IEPL 专线与优惠码 - 机场SSR
- `https://jichangssr.vip/airports/kuaili/` — 快狸（KuaiLi）评测 - 套餐价格、BGP + 专线与优惠码 - 机场SSR
- `https://jichangssr.vip/airports/jilianyun/` — 极连云（JilianCloud）评测 - 套餐价格、全线 IPLC 专线与优惠码 - 机场SSR
- `https://jichangssr.vip/airports/liulianyun/` — 榴莲云（Liulianyun）评测 - 套餐价格、全线 IPLC 专线与优惠码 - 机场SSR
- `https://jichangssr.vip/airports/kexinyun/` — 可信云（Kosing）评测 - 套餐价格、IEPL 专线与优惠码 - 机场SSR
