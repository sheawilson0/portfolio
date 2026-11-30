// Keep first-paint data in sync: the street must be centred before a navigation snapshot.
import { readFile, writeFile } from 'node:fs/promises';
const page = new URL('../shipped/index.html', import.meta.url);
const data = JSON.parse(await readFile(new URL('../assets/data/shipped.json', import.meta.url), 'utf8'));
const block = `<script type="application/json" id="shipped-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
let html = await readFile(page, 'utf8');
html = html.includes('id="shipped-data"') ? html.replace(/<script type="application\/json" id="shipped-data">[\s\S]*?<\/script>/, block) : html.replace('<script src="/assets/js/site.js"', `${block}\n<script src="/assets/js/site.js"`);

// The picture the street opens on (shipped.js: the newest shown ship that isn't under wraps), fetched from the head
// instead of after shipped.js has built the street. Only for a plain <img> (no film, live mascot or lettered tile),
// and not for the drafts view or a link to another ship, which open on something else.
const lead = data.ships.filter((s) => !s.draft && !s.minor).sort((a, b) => b.d.localeCompare(a.d)).find((s) => !s.wraps);
const id = (s) => `${s.d}-${s.t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`; // as in shipped.js
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const plain = lead?.img && !lead.video && ['icon', 'cutout', 'phone', 'screen'].includes(lead.o);
const link = !plain ? '' : !(lead.w && lead.h) ? `<link rel="preload" as="image" fetchpriority="high" href="${attr(lead.img)}">`
  : `<link rel="preload" as="image" fetchpriority="high" imagesrcset="${attr([480, 800, 1200].map((w) => `${lead.img.replace('.webp', `-${w}w.webp`)} ${w}w`).join(', '))}" imagesizes="(max-width: 700px) 280px, 360px">`;
const preload = !link ? '' : `<script id="shipped-lead">if (!new URLSearchParams(location.search).has('drafts') && [${JSON.stringify('#' + id(lead))}, ''].includes(decodeURIComponent(location.hash))) document.head.insertAdjacentHTML('beforeend', ${JSON.stringify(link)});</script>\n`;
html = html.replace(/<script id="shipped-lead">[\s\S]*?<\/script>\n/, '').replace('<script src="/assets/js/sky.js"></script>', () => `${preload}<script src="/assets/js/sky.js"></script>`);
await writeFile(page, html);
