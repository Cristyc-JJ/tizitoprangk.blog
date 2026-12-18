import fs from 'node:fs';
import path from 'node:path';

const DOCS_DIR = path.resolve('docs');
const DIST_DIR = path.resolve('docs/.vitepress/dist');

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
const htmlIssues = [];
const tableStats = [];

for (const f of mdFiles) {
  const rel = path.relative(DOCS_DIR, f).replace(/\\/g, '/');
  const txt = fs.readFileSync(f, 'utf-8');
  // Check for accidentally escaped HTML tags like &lt;div or &lt;a or raw component tags inside code fences
  const escaped = txt.match(/&lt;(div|a|span|table|section|Brand|Ranking|Package|Price|FAQ)/gi) || [];
  // Check for unclosed <div> or <a> in markdown
  const divOpen = (txt.match(/<div\b/gi) || []).length;
  const divClose = (txt.match(/<\/div>/gi) || []).length;
  if (escaped.length > 0 || divOpen !== divClose) {
    htmlIssues.push({ file: rel, escaped, divOpen, divClose });
  }
  const mdTables = (txt.match(/^\|.*\|$/gm) || []).length;
  if (mdTables > 0 || txt.includes('<PackageTable') || txt.includes('<PriceCompare')) {
    tableStats.push({ file: rel, mdTableLines: mdTables, hasPackageTable: txt.includes('<PackageTable'), hasPriceCompare: txt.includes('<PriceCompare') });
  }
}

// Check built HTML for literal Vue component tags or escaped HTML in body
const distHtml = walk(DIST_DIR, '.html', ['assets', 'pagefind', 'images']);
const distRawTags = [];
for (const hf of distHtml) {
  const rel = path.relative(DIST_DIR, hf).replace(/\\/g, '/');
  const html = fs.readFileSync(hf, 'utf-8');
  const mainMatch = html.match(/<main[\s\S]*?<\/main>/i);
  const body = mainMatch ? mainMatch[0] : html;
  if (/&lt;(div|a|span|table|section|BrandProfileHeader|PackageTable|RankingStage)/i.test(body)) {
    distRawTags.push(rel);
  }
}

console.log(JSON.stringify({
  mdCount: mdFiles.length,
  distHtmlCount: distHtml.length,
  htmlIssues,
  distRawTags,
  pagesWithTables: tableStats.length,
}, null, 2));
