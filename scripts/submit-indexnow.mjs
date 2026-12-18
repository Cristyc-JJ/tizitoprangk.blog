import fs from 'node:fs';
import path from 'node:path';

const HOST = 'tizitoprangk.blog';
const KEY = '1f370de92b4c4e2ca2537a681a566243';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

async function main() {
  // 1. Verify live key file is reachable
  const keyRes = await fetch(KEY_LOCATION);
  const keyText = (await keyRes.text()).trim();
  if (keyRes.status !== 200 || keyText !== KEY) {
    console.error(`Key file not ready yet: status=${keyRes.status}, body=${JSON.stringify(keyText)}`);
    process.exit(1);
  }

  // 2. Read URLs from built sitemap.xml
  const smPath = path.resolve('docs/.vitepress/dist/sitemap.xml');
  const smXml = fs.readFileSync(smPath, 'utf-8');
  const urls = Array.from(smXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);

  // 3. Submit to api.indexnow.org
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls,
  };

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  const body = await res.text();
  console.log(JSON.stringify({
    keyLocationStatus: keyRes.status,
    submittedUrlCount: urls.length,
    indexNowStatus: res.status,
    indexNowResponse: body,
  }, null, 2));

  if (res.status < 200 || res.status >= 300) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
