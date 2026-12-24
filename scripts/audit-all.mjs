import fs from 'node:fs';
import path from 'node:path';

const DOCS_DIR = path.resolve('docs');
const DIST_DIR = path.resolve('docs/.vitepress/dist');
const BRANDS_TS = fs.readFileSync(path.resolve('src/data/brands.ts'), 'utf-8');

const EXPECTED_AFFILIATE_URLS = [
  'https://vip02.edgenovaaff.cc/#/register?code=WWiIvxL9',
  'https://vip03.edgenovaaff.cc/#/register?code=WWiIvxL9',
  'https://vip01.edgenovaaff.cc/#/register?code=WWiIvxL9',
  'https://vipmjj01.jlyvipaff.com/#/?code=Uc4Y2yl5',
  'https://gnt001.gntvipaff.cc/#/?code=MGibKzrz',
  'https://wudaogang.speedworldaff.com/#/register?code=HOJbbjuY',
  'https://yj2081.kuailiaff.com/#/register?code=531W9eSU',
  'https://shadow_vps.kosingaff.com/#/register?code=R2ekQaIx',
  'https://youxia01.yunjiexianaff.com/#/?code=XSJTV7XT',
  'https://liu01.dalaoyunaff.com/#/?code=LqIwc3Nf',
  'https://123pps01.huanqiutiaff.com/#/?code=1T3PsUTF',
  'https://eothvip01.shandianshuaff.com/#/?code=EfJpujr9',
  'https://853vip01.liulianyunaff.com/#/?code=cFwn3C3v',
  'https://fugui0077.shenxingaff.com/#/?code=5L345JjO',
];

function walk(dir, extFilter, skipDirs = []) {
  const res = [];
  if (!fs.existsSync(dir)) return res;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!skipDirs.includes(entry.name)) {
        res.push(...walk(full, extFilter, skipDirs));
      }
    } else if (entry.name.endsWith(extFilter)) {
      res.push(full);
    }
  }
  return res;
}

function countCJK(str) {
  const matches = str.match(/[\u4e00-\u9fff]/g);
  return matches ? matches.length : 0;
}

const report = {
  markdownCount: 0,
  htmlCount: 0,
  logosChecked: 0,
  missingLogos: [],
  affiliateUrlsMissing: [],
  brokenInternalLinks: [],
  thinPages: [],
  missingSeo: [],
  sitemapUrls: 0,
  pagefindOk: false,
  robotsOk: false,
  rssOk: false,
  htaccessOk: false,
};

// 1. Check 12 brand logos exist & non-empty
const logoFiles = [
  'bianyuanjiedian.webp', 'jilianyun.webp', 'guangnianti.webp', 'sujie.webp',
  'kuaili.webp', 'kexinyun.webp', 'yunjiexian.webp', 'dalaoyun.webp',
  'huanqiuti.webp', 'shandianshu.webp', 'liulianyun.webp', 'shenxingjiasu.webp',
];
for (const lf of logoFiles) {
  const p = path.join(DOCS_DIR, 'public/images/brands', lf);
  if (!fs.existsSync(p) || fs.statSync(p).size === 0) {
    report.missingLogos.push(lf);
  } else {
    report.logosChecked++;
  }
}

// 2. Check all 12 affiliate URLs in src/data/brands.ts
for (const url of EXPECTED_AFFILIATE_URLS) {
  if (!BRANDS_TS.includes(url)) {
    report.affiliateUrlsMissing.push(url);
  }
}

// 3. Audit Markdown source files
const mdFiles = walk(DOCS_DIR, '.md', ['.vitepress', 'public', 'research', 'reports', 'node_modules']);
report.markdownCount = mdFiles.length;
for (const f of mdFiles) {
  const rel = path.relative(DOCS_DIR, f).replace(/\\/g, '/');
  const raw = fs.readFileSync(f, 'utf-8');
  const body = raw.replace(/^---[\s\S]*?---/, '').replace(/<[^>]+>/g, ' ');
  const cjk = countCJK(body);
  if (rel !== 'index.md' && rel !== 'search.md' && rel !== 'faq/index.md' && rel !== 'comparison/index.md' && rel !== 'brands/index.md' && cjk < 120) {
    report.thinPages.push({ file: rel, cjk });
  }
}

// 4. Audit built dist HTML, links, canonical, sitemap, pagefind, robots, rss
if (fs.existsSync(DIST_DIR)) {
  const htmlFiles = walk(DIST_DIR, '.html', ['assets', 'pagefind', 'images']);
  report.htmlCount = htmlFiles.length;

  const validPaths = new Set();
  for (const hf of htmlFiles) {
    const rel = path.relative(DIST_DIR, hf).replace(/\\/g, '/');
    const clean = rel === 'index.html' ? '/' : '/' + rel.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
    validPaths.add(clean);
    validPaths.add(clean.replace(/\/$/, '') || '/');
    validPaths.add(clean.endsWith('/') ? clean : `${clean}/`);
  }

  for (const hf of htmlFiles) {
    const rel = path.relative(DIST_DIR, hf).replace(/\\/g, '/');
    if (rel === '404.html') continue;
    const html = fs.readFileSync(hf, 'utf-8');
    if (!/<link\s+rel=["']canonical["']/i.test(html) || !/<title>/i.test(html)) {
      report.missingSeo.push(rel);
    }
    const hrefMatches = html.matchAll(/href=["'](\/[^"'#?]+)/g);
    for (const m of hrefMatches) {
      const target = m[1];
      if (target.startsWith('/assets/') || target.startsWith('/images/') || target.startsWith('/pagefind/') || target === '/rss.xml' || target === '/vp-icons.css' || target === '/favicon.svg') continue;
      if (!validPaths.has(target) && !validPaths.has(target.replace(/\/$/, '') || '/')) {
        report.brokenInternalLinks.push({ from: rel, target });
      }
    }
  }

  const smPath = path.join(DIST_DIR, 'sitemap.xml');
  if (fs.existsSync(smPath)) {
    const sm = fs.readFileSync(smPath, 'utf-8');
    report.sitemapUrls = (sm.match(/<loc>/g) || []).length;
  }
  report.pagefindOk = fs.existsSync(path.join(DIST_DIR, 'pagefind/pagefind.js'));
  report.robotsOk = fs.existsSync(path.join(DIST_DIR, 'robots.txt'));
  report.rssOk = fs.existsSync(path.join(DIST_DIR, 'rss.xml'));
  report.htaccessOk = fs.existsSync(path.join(DIST_DIR, '.htaccess'));
}

console.log(JSON.stringify(report, null, 2));

const hasErrors =
  report.missingLogos.length > 0 ||
  report.affiliateUrlsMissing.length > 0 ||
  report.brokenInternalLinks.length > 0 ||
  report.missingSeo.length > 0 ||
  report.thinPages.length > 0 ||
  !report.pagefindOk ||
  !report.robotsOk ||
  !report.rssOk ||
  !report.htaccessOk;

if (hasErrors) {
  process.exit(1);
}
