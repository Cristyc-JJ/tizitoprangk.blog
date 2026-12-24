export interface BrandSourceRecord {
  slug: string;
  cnName: string;
  verifiedDate: string;
  sources: {
    name: string;
    url: string;
    role: '参考品牌资料库' | '官方推广入口';
  }[];
  verificationNote: string;
}

export const VERIFIED_DATE = '2026-12-18';

export const BRAND_SOURCES: Record<string, BrandSourceRecord> = {
  bianyuanjiedian: {
    slug: 'bianyuanjiedian',
    cnName: '边缘节点',
    verifiedDate: VERIFIED_DATE,
    sources: [
      { name: '墙外机场品牌库', url: 'https://fanqiangjichang.cc/brands/bianyuanjiedian/', role: '参考品牌资料库' },
      { name: '机场SSR专题参考', url: 'https://jichangssr.vip/articles/edgenova-deep-review/', role: '参考品牌资料库' },
      { name: '边缘节点官方推广入口（多线路随机分流）', url: 'https://vip01.edgenovaaff.cc/#/register?code=WWiIvxL9', role: '官方推广入口' },
    ],
    verificationNote: '价格、套餐与优惠码源自参考资料线索交叉核对，实际结算以官网实时页面为准；未公开独立实测数据标注为“资料待核验”。',
  },
  jilianyun: {
    slug: 'jilianyun',
    cnName: '极连云',
    verifiedDate: VERIFIED_DATE,
    sources: [
      { name: '墙外机场品牌库', url: 'https://fanqiangjichang.cc/brands/jilianyun/', role: '参考品牌资料库' },
      { name: '机场SSR品牌库', url: 'https://jichangssr.vip/airports/jilianyun/', role: '参考品牌资料库' },
      { name: '极连云官方推广入口', url: 'https://vipmjj01.jlyvipaff.com/#/?code=Uc4Y2yl5', role: '官方推广入口' },
    ],
    verificationNote: '两处参考站套餐数据一致（参考线索），实际可用性与实时价格以官网结算为准。',
  },
  guangnianti: {
    slug: 'guangnianti',
    cnName: '光年梯',
    verifiedDate: VERIFIED_DATE,
    sources: [
      { name: '墙外机场品牌库', url: 'https://fanqiangjichang.cc/brands/guangnianti/', role: '参考品牌资料库' },
      { name: '机场SSR品牌库', url: 'https://jichangssr.vip/airports/guangnianti/', role: '参考品牌资料库' },
      { name: '光年梯官方推广入口', url: 'https://gnt001.gntvipaff.cc/#/?code=MGibKzrz', role: '官方推广入口' },
    ],
    verificationNote: '参考线索已在两处公开资料库交叉核对，独立测速与丢包率标注为待核验。',
  },
  sujie: {
    slug: 'sujie',
    cnName: '速界',
    verifiedDate: VERIFIED_DATE,
    sources: [
      { name: '墙外机场品牌库', url: 'https://fanqiangjichang.cc/brands/sujie/', role: '参考品牌资料库' },
      { name: '机场SSR品牌库', url: 'https://jichangssr.vip/airports/sujie/', role: '参考品牌资料库' },
      { name: '速界官方推广入口', url: 'https://wudaogang.speedworldaff.com/#/register?code=HOJbbjuY', role: '官方推广入口' },
    ],
    verificationNote: '月付/季付/半年付/年付参考线索来自公开品牌库，具体倍率与实时库存以官网为准。',
  },
  kuaili: {
    slug: 'kuaili',
    cnName: '快狸',
    verifiedDate: VERIFIED_DATE,
    sources: [
      { name: '墙外机场品牌库', url: 'https://fanqiangjichang.cc/brands/kuaili/', role: '参考品牌资料库' },
      { name: '机场SSR品牌库', url: 'https://jichangssr.vip/airports/kuaili/', role: '参考品牌资料库' },
      { name: '快狸官方推广入口', url: 'https://yj2081.kuailiaff.com/#/register?code=531W9eSU', role: '官方推广入口' },
    ],
    verificationNote: '月付档位线索来自参考站，长周期定价与流量倍率标注为以官网为准。',
  },
  kexinyun: {
    slug: 'kexinyun',
    cnName: '可信云',
    verifiedDate: VERIFIED_DATE,
    sources: [
      { name: '墙外机场品牌库', url: 'https://fanqiangjichang.cc/brands/kexinyun/', role: '参考品牌资料库' },
      { name: '机场SSR品牌库', url: 'https://jichangssr.vip/airports/kexinyun/', role: '参考品牌资料库' },
      { name: '可信云官方推广入口', url: 'https://shadow_vps.kosingaff.com/#/register?code=R2ekQaIx', role: '官方推广入口' },
    ],
    verificationNote: '套餐与优惠码线索源自参考站交叉比对，独立测速指标待核验。',
  },
  yunjiexian: {
    slug: 'yunjiexian',
    cnName: '云界线',
    verifiedDate: VERIFIED_DATE,
    sources: [
      { name: '墙外机场品牌库', url: 'https://fanqiangjichang.cc/brands/yunjiexian/', role: '参考品牌资料库' },
      { name: '机场SSR品牌库', url: 'https://jichangssr.vip/airports/yunjiexian/', role: '参考品牌资料库' },
      { name: '云界线官方推广入口', url: 'https://youxia01.yunjiexianaff.com/#/?code=XSJTV7XT', role: '官方推广入口' },
    ],
    verificationNote: '入门起步价为参考线索，具体每档流量与倍率以官网实时页面为准。',
  },
  dalaoyun: {
    slug: 'dalaoyun',
    cnName: '大佬云',
    verifiedDate: VERIFIED_DATE,
    sources: [
      { name: '墙外机场品牌库', url: 'https://fanqiangjichang.cc/brands/dalaoyun/', role: '参考品牌资料库' },
      { name: '机场SSR品牌库', url: 'https://jichangssr.vip/airports/dalaoyun/', role: '参考品牌资料库' },
      { name: '大佬云官方推广入口', url: 'https://liu01.dalaoyunaff.com/#/?code=LqIwc3Nf', role: '官方推广入口' },
    ],
    verificationNote: '起步档价格与优惠码线索来自参考站，高阶流量档位以官网为准。',
  },
  huanqiuti: {
    slug: 'huanqiuti',
    cnName: '环球梯',
    verifiedDate: VERIFIED_DATE,
    sources: [
      { name: '墙外机场品牌库', url: 'https://fanqiangjichang.cc/brands/huanqiuti/', role: '参考品牌资料库' },
      { name: '机场SSR品牌库', url: 'https://jichangssr.vip/airports/huanqiuti/', role: '参考品牌资料库' },
      { name: '环球梯官方推广入口', url: 'https://123pps01.huanqiutiaff.com/#/?code=1T3PsUTF', role: '官方推广入口' },
    ],
    verificationNote: '起步价格线索来自参考站，具体流量配置以官网实时档位为准。',
  },
  shandianshu: {
    slug: 'shandianshu',
    cnName: '闪电鼠',
    verifiedDate: VERIFIED_DATE,
    sources: [
      { name: '墙外机场品牌库', url: 'https://fanqiangjichang.cc/brands/shandianshu/', role: '参考品牌资料库' },
      { name: '机场SSR品牌库', url: 'https://jichangssr.vip/airports/shandianshu/', role: '参考品牌资料库' },
      { name: '闪电鼠官方推广入口', url: 'https://eothvip01.shandianshuaff.com/#/?code=EfJpujr9', role: '官方推广入口' },
    ],
    verificationNote: '起步价格与 7 折线索来自参考站，各档位流量配额以官网为准。',
  },
  liulianyun: {
    slug: 'liulianyun',
    cnName: '榴莲云',
    verifiedDate: VERIFIED_DATE,
    sources: [
      { name: '墙外机场品牌库', url: 'https://fanqiangjichang.cc/brands/liulianyun/', role: '参考品牌资料库' },
      { name: '机场SSR品牌库', url: 'https://jichangssr.vip/airports/liulianyun/', role: '参考品牌资料库' },
      { name: '榴莲云官方推广入口', url: 'https://853vip01.liulianyunaff.com/#/?code=cFwn3C3v', role: '官方推广入口' },
    ],
    verificationNote: '起步价格线索来自参考站，具体流量配额与节点列表以官网为准。',
  },
  shenxingjiasu: {
    slug: 'shenxingjiasu',
    cnName: '神行加速',
    verifiedDate: VERIFIED_DATE,
    sources: [
      { name: '墙外机场品牌库', url: 'https://fanqiangjichang.cc/brands/shenxing-jiasu/', role: '参考品牌资料库' },
      { name: '机场SSR品牌库', url: 'https://jichangssr.vip/airports/shenxing-jiasu/', role: '参考品牌资料库' },
      { name: '神行加速官方推广入口', url: 'https://fugui0077.shenxingaff.com/#/?code=5L345JjO', role: '官方推广入口' },
    ],
    verificationNote: '起步价格与移动端定位线索来自参考站，具体流量档位以官网为准。',
  },
};
