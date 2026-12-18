# 梯子TOP榜 V6.0 技术资料与事实核验报告（v6-technical-source-audit）

1. **技术规范依据**：协议与网络诊断文章参照 IETF RFC（TLS 1.3 RFC 8446、QUIC RFC 9000、DNS over HTTPS RFC 8484）、Mihomo（Clash.Meta）与 sing-box 官方配置语义撰写，明确区分传输层原理（IPLC/IEPL/BGP/CN2 GIA）与服务商商业宣传。
2. **商业数据零编造**：12 家品牌套餐、价格与优惠码线索均统一读取 `src/data/brands.ts` 与 `src/data/packages.ts`（核验日期 `2026-12-18`），未公开高阶配额、测速延迟与在线率一律标为“待核验”或“以官网为准”。
3. **主推与链接合规**：全站仅保留「边缘节点」为唯一重点主推品牌；12 条原始推广 URL 逐字符校验一致，外部注册按钮均含 `target="_blank" rel="sponsored nofollow noopener noreferrer"`。
