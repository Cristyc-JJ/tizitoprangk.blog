export const SITE_META = {
  domain: 'tizitoprangk.blog',
  origin: 'https://tizitoprangk.blog',
  brandName: '梯子TOP榜',
  tagline: '中文梯子推荐、4D 立体排行榜、品牌评测与网络知识百科门户',
  verifiedDate: '2026-12-18',
  // 开发与本地预览阶段默认不开放索引，正式上线前通过环境变量 VITE_ALLOW_INDEX=true 切换
  allowIndex: process.env.VITE_ALLOW_INDEX === 'true',
};

export interface KeywordMappingItem {
  url: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  intent: '商业总榜' | '场景决策' | '品牌评测' | '价格对比' | '知识指南' | '客户端教程' | '问答聚合';
}

export const KEYWORD_MAP: KeywordMappingItem[] = [
  { url: '/', primaryKeyword: '2026-2027 梯子推荐排行榜', secondaryKeywords: ['梯子TOP榜', '梯子推荐', '梯子排行榜', '边缘节点'], intent: '商业总榜' },
  { url: '/recommend/', primaryKeyword: '梯子推荐', secondaryKeywords: ['梯子推荐榜', '梯子哪个好用', '机场推荐'], intent: '商业总榜' },
  { url: '/recommend/2026/', primaryKeyword: '2026梯子推荐', secondaryKeywords: ['2026机场推荐', '2026稳定梯子'], intent: '商业总榜' },
  { url: '/recommend/2027/', primaryKeyword: '2027梯子推荐', secondaryKeywords: ['2027梯子排行榜', '2027机场推荐'], intent: '商业总榜' },
  { url: '/ranking/', primaryKeyword: '梯子排行榜', secondaryKeywords: ['梯子排名', '机场排行榜', '综合推荐榜'], intent: '商业总榜' },
  { url: '/comparison/', primaryKeyword: '梯子套餐对比', secondaryKeywords: ['流量单价计算器', '月付年付折算'], intent: '价格对比' },
  { url: '/faq/', primaryKeyword: '梯子常见问题', secondaryKeywords: ['梯子FAQ', '科学上网问题汇总'], intent: '问答聚合' },
];
