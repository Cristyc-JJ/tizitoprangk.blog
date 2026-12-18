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

function cleanBodyForCJK(raw) {
  let s = raw.replace(/^---[\s\S]*?---/, '');
  // Remove code blocks
  s = s.replace(/```[\s\S]*?```/g, ' ');
  // Remove Vue/HTML component tags
  s = s.replace(/<[A-Z][A-Za-z0-9]*[^>]*\/>/g, ' ');
  s = s.replace(/<[a-zA-Z0-9-]+[^>]*>[\s\S]*?<\/[a-zA-Z0-9-]+>/g, (m) => {
    // Keep inner text for standard tags like a/div/p if short, strip BrandProfileHeader/PackageTable/etc.
    if (/^<(BrandProfileHeader|BrandSourcesBox|PackageTable|PriceCompare|FAQSection|RankingStage|FourDHero|HomePortalSections|SearchPanel)/i.test(m)) {
      return ' ';
    }
    return m.replace(/<[^>]+>/g, ' ');
  });
  s = s.replace(/<[^>]+>/g, ' ');
  const matches = s.match(/[\u4e00-\u9fff]/g);
  return matches ? matches.length : 0;
}

function extractMeta(raw) {
  const fm = raw.match(/^---([\s\S]*?)---/);
  const block = fm ? fm[1] : '';
  const title = (block.match(/^title:\s*(.+)$/m) || [])[1]?.trim() || '';
  const desc = (block.match(/^description:\s*(.+)$/m) || [])[1]?.trim() || '';
  const h1 = (raw.match(/^#\s+(.+)$/m) || [])[1]?.trim() || '';
  const internalLinks = Array.from(raw.matchAll(/\]\((\/[^)#\s]+)/g)).map((m) => m[1]);
  return { title, desc, h1, internalLinks };
}

const mdFiles = walk(DOCS_DIR, '.md', ['.vitepress', 'public', 'research', 'reports', 'node_modules']);

const invRows = ['URL,标题,分类,有效汉字数,目标字数,质量分级,内链数'];
const wcRows = ['URL,文章标题,分类,原字数,新字数,目标字数,完成状态,最后更新时间'];

const linkGraph = {};
const inboundCount = {};
const shortArticles = [];

for (const f of mdFiles) {
  const rel = path.relative(DOCS_DIR, f).replace(/\\/g, '/');
  const url = rel === 'index.md' ? '/' : '/' + rel.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');
  const cat = rel.includes('/') ? rel.split('/')[0] : 'root';
  const raw = fs.readFileSync(f, 'utf-8');
  const cjk = cleanBodyForCJK(raw);
  const meta = extractMeta(raw);
  const target = (cat === 'root' || cat === 'about' || rel === 'search.md' || rel === 'comparison/index.md' || rel === 'faq/index.md') ? 300 : 5000;
  const grade = cjk >= target ? 'A' : 'B';

  linkGraph[url] = meta.internalLinks;
  for (const l of meta.internalLinks) {
    const norm = l.replace(/\.html$/, '');
    inboundCount[norm] = (inboundCount[norm] || 0) + 1;
  }

  const safeTitle = `"${(meta.title || meta.h1 || url).replace(/"/g, '""')}"`;
  invRows.push(`${url},${safeTitle},${cat},${cjk},${target},${grade},${meta.internalLinks.length}`);
  wcRows.push(`${url},${safeTitle},${cat},${cjk},${cjk},${target},${cjk >= target ? '达标' : '待扩充'},2026-12-18`);

  if (cjk < target) {
    shortArticles.push({ url, cat, cjk, target });
  }
}

fs.writeFileSync(path.join(REPORTS_DIR, 'v6-content-inventory.csv'), '\uFEFF' + invRows.join('\n'), 'utf-8');
fs.writeFileSync(path.join(REPORTS_DIR, 'article-word-count.csv'), '\uFEFF' + wcRows.join('\n'), 'utf-8');

console.log(JSON.stringify({
  totalPages: mdFiles.length,
  belowTargetCount: shortArticles.length,
  topBelow: shortArticles.slice(0, 15),
  sampleCategories: Object.entries(
    shortArticles.reduce((acc, x) => { acc[x.cat] = (acc[x.cat] || 0) + 1; return acc; }, {})
  ),
}, null, 2));
