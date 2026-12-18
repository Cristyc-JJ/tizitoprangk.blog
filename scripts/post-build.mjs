import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('docs/.vitepress/dist');
const ORIGIN = 'https://tizitoprangk.blog';
const ALLOW_INDEX = process.env.VITE_ALLOW_INDEX !== 'false';

if (!fs.existsSync(DIST_DIR)) {
  console.error('dist directory not found:', DIST_DIR);
  process.exit(1);
}

// 1. Generate robots.txt according to environment mode
const robotsLines = ALLOW_INDEX
  ? ['User-agent: *', 'Allow: /', '', `Sitemap: ${ORIGIN}/sitemap.xml`]
  : [
      '# Development / Preview mode: indexing disabled until final acceptance & production release',
      'User-agent: *',
      'Disallow: /',
      '',
      `# Production Sitemap (enabled when VITE_ALLOW_INDEX=true): ${ORIGIN}/sitemap.xml`,
    ];

fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsLines.join('\n') + '\n', 'utf-8');

// 2. Generate rss.xml from built HTML files
const htmlFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'assets' && entry.name !== 'pagefind' && entry.name !== 'images') {
        walk(full);
      }
    } else if (entry.name.endsWith('.html') && entry.name !== '404.html') {
      htmlFiles.push(full);
    }
  }
}
walk(DIST_DIR);

const items = htmlFiles.slice(0, 40).map((file) => {
  const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
  const urlPath = rel === 'index.html' ? '/' : '/' + rel.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
  const content = fs.readFileSync(file, 'utf-8');
  const titleMatch = content.match(/<title>([^<]+)<\/title>/i);
  const descMatch = content.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
  const title = (titleMatch ? titleMatch[1] : urlPath).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const desc = (descMatch ? descMatch[1] : '梯子TOP榜专业内容').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `    <item>
      <title>${title}</title>
      <link>${ORIGIN}${urlPath}</link>
      <guid>${ORIGIN}${urlPath}</guid>
      <description>${desc}</description>
      <pubDate>Fri, 18 Dec 2026 12:00:00 +0800</pubDate>
    </item>`;
});

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>梯子TOP榜（tizitoprangk.blog）</title>
    <link>${ORIGIN}</link>
    <description>2026-2027 中文梯子推荐、4D 立体排行榜、品牌评测与网络知识百科门户</description>
    <language>zh-CN</language>
    <atom:link href="${ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />
${items.join('\n')}
  </channel>
</rss>
`;

fs.writeFileSync(path.join(DIST_DIR, 'rss.xml'), rssXml, 'utf-8');
console.log(`post-build complete: robots.txt (ALLOW_INDEX=${ALLOW_INDEX}) and rss.xml (${items.length} items) generated.`);
