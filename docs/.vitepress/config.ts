import { defineConfig } from 'vitepress';
import { SITE_META } from '../../src/data/keywords';
import { BRANDS } from '../../src/data/brands';

const ALLOW_INDEX = process.env.VITE_ALLOW_INDEX !== 'false';

export default defineConfig({
  lang: 'zh-CN',
  title: '梯子TOP榜',
  description: '2026-2027 中文梯子推荐、4D 立体排行榜、十二家品牌深度评测、套餐价格对比与网络知识百科门户。',
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: ['research/**', 'reports/**'],
  sitemap: {
    hostname: SITE_META.origin,
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#397DEB' }],
    ['meta', { name: 'robots', content: ALLOW_INDEX ? 'index, follow' : 'noindex, nofollow' }],
    ['meta', { property: 'og:site_name', content: '梯子TOP榜' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: '梯子TOP榜 RSS', href: '/rss.xml' }],
  ],
  transformPageData(pageData) {
    const cleanPath = pageData.relativePath
      .replace(/(^|\/)index\.md$/, '$1')
      .replace(/\.md$/, '');
    const canonicalUrl = `${SITE_META.origin}/${cleanPath}`.replace(/\/+$/, '') || SITE_META.origin;
    const title = pageData.title || '梯子TOP榜';
    const description = pageData.description || SITE_META.tagline;

    pageData.frontmatter.head ??= [];
    pageData.frontmatter.head.push(
      ['link', { rel: 'canonical', href: canonicalUrl }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: canonicalUrl }],
    );

    const orgSchema = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: '梯子TOP榜',
      url: SITE_META.origin,
    };

    const webSiteSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: '梯子TOP榜',
      url: SITE_META.origin,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_META.origin}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    };

    const schemas: Record<string, unknown>[] = [orgSchema, webSiteSchema];

    if (cleanPath && cleanPath !== 'index') {
      const parts = cleanPath.replace(/\/$/, '').split('/').filter(Boolean);
      const itemListElement = [
        { '@type': 'ListItem', position: 1, name: '首页', item: SITE_META.origin },
        ...parts.map((seg, i) => ({
          '@type': 'ListItem',
          position: i + 2,
          name: seg,
          item: `${SITE_META.origin}/${parts.slice(0, i + 1).join('/')}`,
        })),
      ];
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement,
      });
    }

    if (cleanPath === '' || cleanPath === 'ranking/' || cleanPath === 'ranking') {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: '2026-2027 梯子推荐排行榜',
        numberOfItems: BRANDS.length,
        itemListElement: BRANDS.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: `${b.cnName}（${b.enName}）`,
          url: `${SITE_META.origin}/brands/${b.slug}`,
        })),
      });
    } else {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        description,
        dateModified: SITE_META.verifiedDate,
        author: { '@type': 'Organization', name: '梯子TOP榜编辑部' },
        mainEntityOfPage: canonicalUrl,
      });
    }

    for (const sc of schemas) {
      pageData.frontmatter.head.push([
        'script',
        { type: 'application/ld+json' },
        JSON.stringify(sc),
      ]);
    }
  },
  themeConfig: {
    siteTitle: '梯子TOP榜',
    outline: {
      level: [2, 3],
      label: '本页目录',
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },
    lastUpdated: {
      text: '最近核验更新',
    },
    nav: [
      { text: '首页', link: '/' },
      {
        text: '梯子推荐',
        items: [
          { text: '梯子推荐总览', link: '/recommend/' },
          { text: '2026 梯子推荐', link: '/recommend/2026' },
          { text: '2027 梯子推荐', link: '/recommend/2027' },
          { text: '最新梯子推荐', link: '/recommend/latest' },
          { text: '稳定梯子推荐', link: '/recommend/stable' },
          { text: '便宜梯子推荐', link: '/recommend/cheap' },
          { text: '高性价比梯子', link: '/recommend/value' },
          { text: '专线梯子推荐', link: '/recommend/dedicated' },
          { text: '新手梯子推荐', link: '/recommend/beginner' },
          { text: '高速梯子推荐', link: '/recommend/high-speed' },
          { text: '梯子哪个好', link: '/recommend/which-is-best' },
        ],
      },
      {
        text: '梯子排行榜',
        items: [
          { text: '综合推荐榜', link: '/ranking/' },
          { text: '月付梯子排行榜', link: '/ranking/monthly' },
          { text: '年付梯子排行榜', link: '/ranking/annual' },
          { text: '低价梯子排行榜', link: '/ranking/low-price' },
          { text: '大流量梯子排行榜', link: '/ranking/high-traffic' },
          { text: '专线梯子排行榜', link: '/ranking/dedicated' },
          { text: '品牌资料完整度对比', link: '/ranking/completeness' },
          { text: '套餐性价比排行', link: '/ranking/cost-performance' },
        ],
      },
      {
        text: '品牌评测',
        items: [
          { text: '品牌资料库总览', link: '/brands/' },
          ...BRANDS.map((b) => ({
            text: `${b.order < 10 ? `0${b.order}` : b.order} ${b.cnName}${b.isFeatured ? '（主推）' : ''}`,
            link: `/brands/${b.slug}`,
          })),
        ],
      },
      { text: '套餐对比', link: '/comparison/' },
      {
        text: '实用工具',
        items: [
          { text: '工具中心总览', link: '/tools/' },
          { text: '梯子选购助手', link: '/tools/selector' },
          { text: '套餐单价计算器', link: '/comparison/' },
          { text: '网络知识图谱', link: '/tools/knowledge-graph' },
          { text: '全站更新记录', link: '/tools/updates' },
        ],
      },
      {
        text: '使用场景',
        items: [
          { text: '使用场景总览', link: '/scenarios/' },
          { text: 'AI 工具', link: '/scenarios/ai-tools' },
          { text: 'ChatGPT', link: '/scenarios/chatgpt' },
          { text: 'Gemini', link: '/scenarios/gemini' },
          { text: 'Claude', link: '/scenarios/claude' },
          { text: 'Netflix', link: '/scenarios/netflix' },
          { text: 'Disney+', link: '/scenarios/disney-plus' },
          { text: '海外办公', link: '/scenarios/overseas-work' },
          { text: '日常浏览', link: '/scenarios/daily-browsing' },
          { text: '视频娱乐', link: '/scenarios/video-entertainment' },
          { text: '手机使用', link: '/scenarios/mobile' },
          { text: '电脑使用', link: '/scenarios/desktop' },
          { text: 'Windows 梯子', link: '/scenarios/windows' },
          { text: 'iPhone 梯子', link: '/scenarios/iphone' },
          { text: '安卓梯子', link: '/scenarios/android' },
        ],
      },
      {
        text: '梯子指南',
        items: [
          { text: '梯子指南总览', link: '/guides/' },
          { text: '梯子是什么', link: '/guides/what-is-tizi' },
          { text: '梯子和机场有什么区别', link: '/guides/tizi-vs-airport' },
          { text: '梯子怎么选', link: '/guides/how-to-choose' },
          { text: '付费梯子怎么选', link: '/guides/paid-vs-free' },
          { text: '梯子价格怎么看', link: '/guides/how-to-read-price' },
          { text: '梯子稳定性怎么看', link: '/guides/how-to-judge-stability' },
          { text: '梯子线路怎么判断', link: '/guides/how-to-judge-routes' },
          { text: '购买前如何核实套餐', link: '/guides/pre-purchase-verification' },
        ],
      },
      {
        text: '客户端教程',
        items: [
          { text: '客户端教程总览', link: '/tutorials/' },
          { text: 'Clash Verge Rev', link: '/tutorials/clash-verge-rev' },
          { text: 'Mihomo', link: '/tutorials/mihomo' },
          { text: 'Shadowrocket', link: '/tutorials/shadowrocket' },
          { text: 'v2rayN', link: '/tutorials/v2rayn' },
          { text: 'sing-box', link: '/tutorials/sing-box' },
          { text: 'Stash', link: '/tutorials/stash' },
          { text: 'FlClash', link: '/tutorials/flclash' },
        ],
      },
      {
        text: '网络知识',
        items: [
          { text: '网络知识总览', link: '/knowledge/' },
          { text: 'IEPL 专线', link: '/knowledge/iepl' },
          { text: 'IPLC 专线', link: '/knowledge/iplc' },
          { text: 'BGP 中转', link: '/knowledge/bgp' },
          { text: 'CN2 GIA', link: '/knowledge/cn2-gia' },
          { text: 'VLESS 协议', link: '/knowledge/vless' },
          { text: 'Shadowsocks', link: '/knowledge/shadowsocks' },
          { text: 'Trojan 协议', link: '/knowledge/trojan' },
          { text: 'Hysteria2 协议', link: '/knowledge/hysteria2' },
          { text: '节点倍率', link: '/knowledge/node-multiplier' },
          { text: 'DNS 解析与防泄漏', link: '/knowledge/dns' },
          { text: '分流规则', link: '/knowledge/routing-rules' },
          { text: 'TUN 模式', link: '/knowledge/tun-mode' },
        ],
      },
      { text: '故障排查', link: '/troubleshooting/' },
      { text: '常见问题', link: '/faq/' },
    ],
    sidebar: {
      '/recommend/': [
        {
          text: '梯子推荐专题',
          items: [
            { text: '梯子推荐总览', link: '/recommend/' },
            { text: '2026 梯子推荐', link: '/recommend/2026' },
            { text: '2027 梯子推荐', link: '/recommend/2027' },
            { text: '最新梯子推荐', link: '/recommend/latest' },
            { text: '稳定梯子推荐', link: '/recommend/stable' },
            { text: '便宜梯子推荐', link: '/recommend/cheap' },
            { text: '高性价比梯子', link: '/recommend/value' },
            { text: '专线梯子推荐', link: '/recommend/dedicated' },
            { text: '新手梯子推荐', link: '/recommend/beginner' },
          ],
        },
      ],
      '/ranking/': [
        {
          text: '梯子排行榜',
          items: [
            { text: '综合推荐榜', link: '/ranking/' },
            { text: '月付梯子排行榜', link: '/ranking/monthly' },
            { text: '年付梯子排行榜', link: '/ranking/annual' },
            { text: '低价梯子排行榜', link: '/ranking/low-price' },
            { text: '大流量梯子排行榜', link: '/ranking/high-traffic' },
            { text: '专线梯子排行榜', link: '/ranking/dedicated' },
            { text: '品牌资料完整度对比', link: '/ranking/completeness' },
            { text: '套餐性价比排行', link: '/ranking/cost-performance' },
          ],
        },
      ],
      '/brands/': [
        {
          text: '十二家品牌档案与评测',
          items: [
            { text: '品牌资料库总览', link: '/brands/' },
            ...BRANDS.map((b) => ({
              text: `${b.order < 10 ? `0${b.order}` : b.order} ${b.cnName}`,
              link: `/brands/${b.slug}`,
            })),
          ],
        },
      ],
      '/scenarios/': [
        {
          text: '使用场景专题',
          items: [
            { text: '场景选型总览', link: '/scenarios/' },
            { text: 'AI 工具', link: '/scenarios/ai-tools' },
            { text: 'ChatGPT', link: '/scenarios/chatgpt' },
            { text: 'Gemini', link: '/scenarios/gemini' },
            { text: 'Claude', link: '/scenarios/claude' },
            { text: 'Netflix', link: '/scenarios/netflix' },
            { text: 'Disney+', link: '/scenarios/disney-plus' },
            { text: '海外办公', link: '/scenarios/overseas-work' },
            { text: '日常浏览', link: '/scenarios/daily-browsing' },
            { text: '视频娱乐', link: '/scenarios/video-entertainment' },
            { text: '手机使用', link: '/scenarios/mobile' },
            { text: '电脑使用', link: '/scenarios/desktop' },
            { text: 'Windows 梯子', link: '/scenarios/windows' },
            { text: 'iPhone 梯子', link: '/scenarios/iphone' },
            { text: '安卓梯子', link: '/scenarios/android' },
          ],
        },
      ],
      '/guides/': [
        {
          text: '梯子选购指南',
          items: [
            { text: '梯子指南总览', link: '/guides/' },
            { text: '梯子是什么', link: '/guides/what-is-tizi' },
            { text: '梯子和机场有什么区别', link: '/guides/tizi-vs-airport' },
            { text: '梯子怎么选', link: '/guides/how-to-choose' },
            { text: '付费梯子怎么选', link: '/guides/paid-vs-free' },
            { text: '梯子价格怎么看', link: '/guides/how-to-read-price' },
            { text: '梯子稳定性怎么看', link: '/guides/how-to-judge-stability' },
            { text: '梯子线路怎么判断', link: '/guides/how-to-judge-routes' },
            { text: '购买前如何核实套餐', link: '/guides/pre-purchase-verification' },
          ],
        },
      ],
      '/tutorials/': [
        {
          text: '客户端配置教程',
          items: [
            { text: '客户端教程总览', link: '/tutorials/' },
            { text: 'Clash Verge Rev', link: '/tutorials/clash-verge-rev' },
            { text: 'Mihomo', link: '/tutorials/mihomo' },
            { text: 'Shadowrocket', link: '/tutorials/shadowrocket' },
            { text: 'v2rayN', link: '/tutorials/v2rayn' },
            { text: 'sing-box', link: '/tutorials/sing-box' },
            { text: 'Stash', link: '/tutorials/stash' },
            { text: 'FlClash', link: '/tutorials/flclash' },
          ],
        },
      ],
      '/knowledge/': [
        {
          text: '网络与协议知识库',
          items: [
            { text: '网络知识总览', link: '/knowledge/' },
            { text: 'IEPL 专线', link: '/knowledge/iepl' },
            { text: 'IPLC 专线', link: '/knowledge/iplc' },
            { text: 'BGP 中转', link: '/knowledge/bgp' },
            { text: 'CN2 GIA', link: '/knowledge/cn2-gia' },
            { text: 'VLESS 协议', link: '/knowledge/vless' },
            { text: 'Shadowsocks', link: '/knowledge/shadowsocks' },
            { text: 'Trojan 协议', link: '/knowledge/trojan' },
            { text: 'Hysteria2 协议', link: '/knowledge/hysteria2' },
            { text: '节点倍率', link: '/knowledge/node-multiplier' },
            { text: 'DNS 解析与防泄漏', link: '/knowledge/dns' },
            { text: '分流规则', link: '/knowledge/routing-rules' },
            { text: 'TUN 模式', link: '/knowledge/tun-mode' },
          ],
        },
      ],
    },
    footer: {
      message:
        '梯子TOP榜（tizitoprangk.blog）｜ <a href="/search">全站搜索</a> · <a href="/about/methodology">核验方法论</a> · <a href="/about/disclosure">商业披露</a> · <a href="/about/disclaimer">免责声明</a>',
      copyright: '© 2026-2027 梯子TOP榜 · 数据核验日期：2026-12-18',
    },
  },
});
