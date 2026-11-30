// Keep first-paint data in sync: the street must be centred before a navigation snapshot.
import { readFile, writeFile } from 'node:fs/promises';
const page = new URL('../shipped/index.html', import.meta.url);
const data = JSON.parse(await readFile(new URL('../assets/data/shipped.json', import.meta.url), 'utf8'));
const block = `<script type="application/json" id="shipped-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
let html = await readFile(page, 'utf8');
html = html.includes('id="shipped-data"') ? html.replace(/<script type="application\/json" id="shipped-data">[\s\S]*?<\/script>/, block) : html.replace('<script src="/assets/js/site.js"', `${block}\n<script src="/assets/js/site.js"`);

// The picture the street opens on (shipped.js: the newest shown ship that isn't under wraps), fetched from the head
// instead of after shipped.js has built the street. Not for a link to one ship or the drafts view, which open elsewhere.
const lead = data.ships.filter((s) => !s.draft && !s.minor).sort((a, b) => b.d.localeCompare(a.d)).find((s) => !s.wraps);
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const link = !lead?.img ? '' : lead.video || !(lead.w && lead.h) ? `<link rel="preload" as="image" fetchpriority="high" href="${attr(lead.img)}">`
  : `<link rel="preload" as="image" fetchpriority="high" imagesrcset="${attr([480, 800, 1200].map((w) => `${lead.img.replace('.webp', `-${w}w.webp`)} ${w}w`).join(', '))}" imagesizes="(max-width: 700px) 280px, 360px">`;
const preload = `<script id="shipped-lead">if (!location.hash && !/[?&]drafts/.test(location.search)) document.head.insertAdjacentHTML('beforeend', ${JSON.stringify(link)});</script>`;
html = html.includes('id="shipped-lead"') ? html.replace(/<script id="shipped-lead">[\s\S]*?<\/script>/, link ? preload : '') : html.replace('<script src="/assets/js/sky.js"></script>', `${link ? preload + '\n' : ''}<script src="/assets/js/sky.js"></script>`);
await writeFile(page, html);
