import fs from 'node:fs';
import path from 'node:path';

const DOCS_DIR = path.resolve('docs');
const REPORTS_DIR = path.resolve('reports');
fs.mkdirSync(REPORTS_DIR, { recursive: true });

function walk(dir, ext, skip = []) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!skip.includes(e.name)) out.push(...walk(full, ext, skip));
    } else if (e.name.endsWith(ext)) {
      out.push(full);
    }
  }
  return out;
}

const mdFiles = walk(DOCS_DIR, '.md', ['.vitepress', 'public', 'research', 'reports', 'node_modules']);
const validUrls = new Set();
const pageRecords = [];

for (const f of mdFiles) {
  const rel = path.relative(DOCS_DIR, f).replace(/\\/g, '/');
  const url = rel === 'index.md' ? '/' : '/' + rel.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');
  validUrls.add(url);
  validUrls.add(url.replace(/\/$/, '') || '/');
  validUrls.add(url.endsWith('/') ? url : `${url}/`);

  const raw = fs.readFileSync(f, 'utf-8');
  const fm = (raw.match(/^---([\s\S]*?)---/) || [])[1] || '';
  const title = (fm.match(/^title:\s*(.+)$/m) || [])[1]?.trim() || '';
  const desc = (fm.match(/^description:\s*(.+)$/m) || [])[1]?.trim() || '';
  const cat = rel.includes('/') ? rel.split('/')[0] : 'root';
  const links = Array.from(raw.matchAll(/\[([^\]]+)\]\((\/[^)#\s]+)\)/g)).map((m) => ({
    anchor: m[1],
    target: m[2],
  }));

  pageRecords.push({ rel, url, cat, title, desc, links });
}

const inbound = {};
const broken = [];
const linkMapRows = ['来源URL,分类,锚文本,目标URL,目标是否存在'];
const kwRows = ['URL,分类,主Title,MetaDescription长度'];

for (const p of pageRecords) {
  kwRows.push(`${p.url},${p.cat},"${p.title.replace(/"/g, '""')}",${p.desc.length}`);
  for (const l of p.links) {
    const norm = l.target.replace(/\.html$/, '');
    const exists = validUrls.has(norm) || validUrls.has(norm.replace(/\/$/, '') || '/');
    linkMapRows.push(`${p.url},${p.cat},"${l.anchor.replace(/"/g, '""')}",${norm},${exists ? '是' : '否'}`);
    if (!exists) {
      broken.push({ from: p.url, target: norm, anchor: l.anchor });
    } else {
      const key = norm === '/' ? '/' : norm.replace(/\/$/, '');
      inbound[key] = (inbound[key] || 0) + 1;
    }
  }
}

const orphans = pageRecords.filter((p) => {
  if (p.url === '/' || p.cat === 'about') return false;
  const key = p.url.replace(/\/$/, '');
  return !inbound[key];
});

// Topic cluster summary
const clusters = {};
for (const p of pageRecords) {
  clusters[p.cat] = clusters[p.cat] || { count: 0, totalLinks: 0 };
  clusters[p.cat].count++;
  clusters[p.cat].totalLinks += p.links.length;
}

fs.writeFileSync(path.join(REPORTS_DIR, 'v6-internal-link-map.csv'), '\uFEFF' + linkMapRows.join('\n'), 'utf-8');
fs.writeFileSync(path.join(REPORTS_DIR, 'v6-keyword-map.csv'), '\uFEFF' + kwRows.join('\n'), 'utf-8');

fs.writeFileSync(
  path.join(REPORTS_DIR, 'v6-broken-links.md'),
  `# V6.0 站内死链扫描报告\n\n- 扫描页面总数：${pageRecords.length}\n- 发现死链数：${broken.length}\n\n` +
    (broken.length ? broken.map((b) => `- \`${b.from}\` → \`${b.target}\`（锚文本：${b.anchor}）`).join('\n') : '全站 0 死链。\n'),
  'utf-8',
);

fs.writeFileSync(
  path.join(REPORTS_DIR, 'v6-orphan-pages.md'),
  `# V6.0 孤立页面检查报告\n\n- 未被其他 Markdown 正文内链引用的页面数：${orphans.length}\n\n` +
    (orphans.length ? orphans.map((o) => `- \`${o.url}\`（${o.title}）`).join('\n') : '所有主要内容页均已被站内内链网络覆盖。\n'),
  'utf-8',
);

fs.writeFileSync(
  path.join(REPORTS_DIR, 'v6-topic-clusters.md'),
  `# V6.0 主题集群与内链密度报告\n\n| 主题集群 | 页面数 | 出站内链总数 | 平均每页内链 |\n| :--- | :---: | :---: | :---: |\n` +
    Object.entries(clusters)
      .map(([c, v]) => `| \`${c}\` | ${v.count} | ${v.totalLinks} | ${(v.totalLinks / v.count).toFixed(1)} |`)
      .join('\n') +
    '\n',
  'utf-8',
);

console.log(JSON.stringify({ totalPages: pageRecords.length, brokenCount: broken.length, orphanCount: orphans.length, clusters }, null, 2));
