// Writes build/<route>/index.html with route-specific title, description and share tags.
const fs = require('fs');
const path = require('path');
const seo = require('../src/seo/pages.json');

const build = path.join(__dirname, '..', 'build');
const base = fs.readFileSync(path.join(build, 'index.html'), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const setTag = (html, re, value) => {
  if (!re.test(html)) throw new Error(`Tag not found: ${re}`);
  return html.replace(re, (m, pre, _old, post) => `${pre}${value}${post}`);
};

for (const [route, p] of Object.entries(seo.pages)) {
  const url = `${seo.siteUrl}${route === '/' ? '/' : route}`;
  const image = `${seo.siteUrl}${p.image}`;
  let html = base;
  html = setTag(html, /(<title>)([^<]*)(<\/title>)/, esc(p.title));
  html = setTag(html, /(<meta name="description" content=")([^"]*)(")/, esc(p.description));
  html = setTag(html, /(<link rel="canonical" href=")([^"]*)(")/, url);
  html = setTag(html, /(<meta property="og:url" content=")([^"]*)(")/, url);
  html = setTag(html, /(<meta property="og:title" content=")([^"]*)(")/, esc(p.ogTitle));
  html = setTag(html, /(<meta property="og:description" content=")([^"]*)(")/, esc(p.description));
  html = setTag(html, /(<meta property="og:image" content=")([^"]*)(")/, image);
  html = setTag(html, /(<meta property="og:image:secure_url" content=")([^"]*)(")/, image);
  html = setTag(html, /(<meta property="og:image:type" content=")([^"]*)(")/, p.imageType);
  html = setTag(html, /(<meta property="og:image:alt" content=")([^"]*)(")/, esc(p.imageAlt));
  html = setTag(html, /(<meta name="twitter:title" content=")([^"]*)(")/, esc(p.ogTitle));
  html = setTag(html, /(<meta name="twitter:description" content=")([^"]*)(")/, esc(p.description));
  html = setTag(html, /(<meta name="twitter:image" content=")([^"]*)(")/, image);
  html = setTag(html, /(<div id="seo-summary"[^>]*>)([\s\S]*?)(<\/div>)/, `<h1>${esc(p.title)}</h1><p>${esc(p.summary)}</p>`);
  const out = route === '/' ? path.join(build, 'index.html') : path.join(build, route.slice(1), 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log(`prerendered meta: ${route} -> ${path.relative(build, out)}`);
}
