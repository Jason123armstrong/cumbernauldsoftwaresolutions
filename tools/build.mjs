// Builds the static site: wraps each page in src/ with the shared header, footer and wiki sidebar.
// Run from the site folder:  node tools/build.mjs
// Each source file starts with a JSON header comment:  <!--{"title": "...", "description": "..."}-->
// Optional header keys: "fullTitle" (the whole <title>), "ogImage", "ogImageAlt", "jsonld" ("home" or "about").
//
// v3 (Dec 2026): the home, About and privacy pages use site.css. The golf page and its guide are hidden until the
// app is released: they are still built (style.css, noindex) but nothing in the menu, footer or sitemap links to them.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "Cumbernauld Software Solutions";
const DOMAIN = "https://cumbernauldsoftwaresolutions.com";
const YEAR = new Date().getFullYear();

// Top-level pages: source file -> output file
const pages = [
  { src: "pages/index.html", out: "index.html", nav: "home" },
  { src: "pages/how-we-build.html", out: "how-we-build.html", nav: "how" },
  { src: "pages/about.html", out: "about.html", nav: "about" },
  { src: "pages/privacy.html", out: "privacy.html", nav: "privacy" },
  // Hidden until the golf app is released: built, noindex, unlinked.
  { src: "pages/golf-score-and-more.html", out: "golf-score-and-more.html", nav: "app", legacy: true, noindex: true },
  // The golf app's own privacy policy (was privacy.html until Dec 2026): kept for the hidden guide, noindex, unlinked.
  { src: "pages/golf-score-and-more-privacy.html", out: "golf-score-and-more-privacy.html", nav: "privacy", noindex: true },
];
// Pages listed in sitemap.xml (the hidden golf pages are left out).
const sitemapUrls = ["", "how-we-build.html", "about.html", "privacy.html"];

// Wiki: grouped and in reading order
export const wiki = [
  { group: "Getting started", items: [
    ["index", "Guide home"],
    ["getting-started", "Install and first steps"],
    ["home-screen", "Finding your way around"],
  ]},
  { group: "Playing a round", items: [
    ["new-round", "Start a new round"],
    ["scoring", "Score a hole"],
    ["distances", "Hole map, GPS and distances"],
    ["shot-notes", "Tee shots, putts and notes"],
    ["scorecard", "The full scorecard"],
  ]},
  { group: "Playing with others", items: [
    ["live-card", "Share a live group card"],
    ["competitions", "Run a competition"],
    ["friends", "Follow friends"],
  ]},
  { group: "Courses and players", items: [
    ["courses", "Find and add courses"],
    ["scan-scorecard", "Scan a paper scorecard"],
    ["players", "Players and handicaps"],
  ]},
  { group: "After the round", items: [
    ["history", "Round history and awards"],
    ["analysis", "Analysis and handicap index"],
  ]},
  { group: "Settings and help", items: [
    ["options", "Options and cloud backup"],
    ["your-data", "Your data and privacy"],
    ["troubleshooting", "Troubleshooting and FAQ"],
  ]},
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function readSource(rel) {
  const raw = readFileSync(join(root, "src", rel), "utf8");
  const m = raw.match(/^<!--(\{[\s\S]*?\})-->\s*/);
  if (!m) throw new Error(`Missing JSON header in src/${rel}`);
  return { meta: JSON.parse(m[1]), body: raw.slice(m[0].length) };
}

/** The company mark (blue CSS circuit logo), on every page. */
const logo = (p) => `<img class="brand-mark" src="${p}img/company-icon.png" alt="" width="38" height="38">`;

function header(p, nav) {
  const cur = (k) => (nav === k ? ' aria-current="page"' : "");
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="${p}index.html">${logo(p)}<span>Cumbernauld Software<small>Solutions Ltd</small></span></a>
    <button class="menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="site-nav">&#9776;</button>
    <nav class="nav" id="site-nav" aria-label="Main">
      <a href="${p}index.html"${cur("home")}>Home</a>
      <a href="${p}how-we-build.html"${cur("how")}>How we build</a>
      <a href="${p}about.html"${cur("about")}>About</a>
      <a href="${p}privacy.html"${cur("privacy")}>Privacy</a>
      <a class="cta" href="${p}index.html#contact">Contact</a>
    </nav>
  </div>
</header>`;
}

function footer(p) {
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="cols">
      <div>
        <a class="brand" href="${p}index.html">${logo(p)}<span>Cumbernauld Software<small>Solutions Ltd</small></span></a>
        <p style="max-width:320px">Independent software company in Cumbernauld, Scotland. Makers of Chessosaurus.</p>
      </div>
      <div><h2 class="foot-h">Apps</h2><ul>
        <li><a href="https://www.chessosaurus.com/">Chessosaurus</a></li>
      </ul></div>
      <div><h2 class="foot-h">Company</h2><ul>
        <li><a href="${p}how-we-build.html">How we build</a></li>
        <li><a href="${p}about.html">About</a></li>
        <li><a href="${p}index.html#services">Services</a></li>
        <li><a href="${p}index.html#contact">Contact</a></li>
      </ul></div>
      <div><h2 class="foot-h">Legal</h2><ul>
        <li><a href="${p}privacy.html">Privacy policy</a></li>
      </ul></div>
    </div>
    <div class="legal">
      <span>&copy; ${YEAR} Cumbernauld Software Solutions Ltd. All rights reserved.</span>
      <span>Cumbernauld Software Solutions Ltd is a private limited company registered in Scotland, company number SC717373. Registered office: 26 Wellesley Drive, Cumbernauld, Glasgow, G68 9PG, Scotland.</span>
    </div>
  </div>
</footer>`;
}

const script = `<script>
(function () {
  var b = document.querySelector('.menu-btn'), n = document.getElementById('site-nav');
  if (b && n) b.addEventListener('click', function () {
    var open = n.classList.toggle('open'); b.setAttribute('aria-expanded', open ? 'true' : 'false');
    b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  if (b && n) n.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { n.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Open menu'); }
  });
  var d = document.querySelector('.wiki-nav details');
  if (d && window.matchMedia('(max-width: 900px)').matches) d.removeAttribute('open');
  var s = document.getElementById('wiki-search');
  if (s) s.addEventListener('input', function () {
    var q = s.value.trim().toLowerCase(), any = false;
    if (q && d) d.setAttribute('open', '');
    document.querySelectorAll('.wiki-nav li').forEach(function (li) {
      var hit = !q || (li.textContent + ' ' + (li.dataset.keys || '')).toLowerCase().indexOf(q) !== -1;
      li.style.display = hit ? '' : 'none'; if (hit) any = true;
    });
    document.querySelectorAll('.wiki-nav h4').forEach(function (h) {
      var ul = h.nextElementSibling, vis = ul && Array.prototype.some.call(ul.children, function (li) { return li.style.display !== 'none'; });
      h.style.display = vis ? '' : 'none';
    });
    var nr = document.querySelector('.no-results'); if (nr) nr.style.display = any ? 'none' : 'block';
  });
})();
</script>`;

function jsonLd(kind) {
  const org = { "@type": "Organization", "@id": `${DOMAIN}/#org`, name: SITE, legalName: "Cumbernauld Software Solutions Ltd",
    url: `${DOMAIN}/`, logo: `${DOMAIN}/img/company-logo.png`, email: "info@cumbernauldsoftwaresolutions.com",
    foundingDate: "2021", identifier: "SC717373", sameAs: ["https://www.chessosaurus.com/"],
    founder: { "@id": `${DOMAIN}/about.html#jason` } };
  const person = { "@type": "Person", "@id": `${DOMAIN}/about.html#jason`, name: "Jason Armstrong", jobTitle: "Founder and Director",
    worksFor: { "@id": `${DOMAIN}/#org` }, image: `${DOMAIN}/img/photo-5-site-avatar.jpg`, url: `${DOMAIN}/about.html` };
  // No price and no offers: the owner's rule (Dec 2026) is no price anywhere on the company site.
  const app = { "@type": "SoftwareApplication", name: "Chessosaurus", url: "https://www.chessosaurus.com/",
    applicationCategory: "EducationalApplication", operatingSystem: "Android 8.0 or later; Fire OS 7 or later",
    audience: { "@type": "PeopleAudience", suggestedMinAge: 6, suggestedMaxAge: 12 },
    publisher: { "@id": `${DOMAIN}/#org` }, image: `${DOMAIN}/img/og-chessosaurus.jpg` };
  const graph = kind === "home" ? [org, person, app]
    : kind === "about" ? [org, person, { "@type": "ProfilePage", url: `${DOMAIN}/about.html`, mainEntity: { "@id": `${DOMAIN}/about.html#jason` } }]
    : null;
  return graph ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>\n` : "";
}

function layout({ title, fullTitle: ft, description, body, p, nav, canonical, legacy, noindex, ogImage, ogImageAlt, jsonld }) {
  const fullTitle = ft || (title === SITE ? SITE : `${title} · ${SITE}`);
  const og = ogImage || "img/og-chessosaurus.jpg";
  const head = legacy
    ? `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${p}style.css">`
    : `<link rel="stylesheet" href="${p}site.css">`;
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">\n' : ""}<link rel="canonical" href="${DOMAIN}/${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${DOMAIN}/${canonical}">
<meta property="og:image" content="${DOMAIN}/${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
${ogImageAlt ? `<meta property="og:image:alt" content="${esc(ogImageAlt)}">\n` : ""}<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${legacy ? "#0b2e18" : "#0b1d36"}">
<link rel="icon" href="${p}favicon-64.png" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="${p}apple-touch-icon.png">
${head}
${jsonLd(jsonld)}</head>
<body>
${header(p, nav)}
<main id="main">
${body}
</main>
${footer(p)}
${script}
</body>
</html>
`;
}

function wikiNav(active) {
  const groups = wiki.map((g) => `<h4>${esc(g.group)}</h4><ul>${g.items.map(([slug, label]) => {
    const { meta } = readSource(`wiki/${slug}.html`);
    return `<li data-keys="${esc(meta.keywords || "")}"><a href="${slug}.html"${slug === active ? ' aria-current="page"' : ""}>${esc(label)}</a></li>`;
  }).join("")}</ul>`).join("");
  return `<aside class="wiki-nav" aria-label="Guide contents">
  <input class="wiki-search" id="wiki-search" type="search" placeholder="Search the guide" aria-label="Search the guide">
  <details open><summary>Guide contents</summary>${groups}<p class="no-results">No matching pages.</p></details>
</aside>`;
}

function buildPages() {
  for (const pg of pages) {
    const { meta, body } = readSource(pg.src);
    const canonical = pg.out === "index.html" ? "" : pg.out;
    writeFileSync(join(root, pg.out), layout({ ...meta, body, p: "", nav: pg.nav, canonical, legacy: pg.legacy, noindex: pg.noindex }));
    console.log("built", pg.out);
  }
}

function buildWiki() {
  mkdirSync(join(root, "wiki"), { recursive: true });
  const flat = wiki.flatMap((g) => g.items);
  flat.forEach(([slug, label], i) => {
    if (!existsSync(join(root, "src", "wiki", `${slug}.html`))) throw new Error(`Missing src/wiki/${slug}.html`);
    const { meta, body } = readSource(`wiki/${slug}.html`);
    const prev = flat[i - 1], next = flat[i + 1];
    const pager = `<nav class="pager" aria-label="Previous and next">
      ${prev ? `<a href="${prev[0]}.html"><small>Previous</small>&larr; ${esc(prev[1])}</a>` : "<span></span>"}
      ${next ? `<a href="${next[0]}.html" style="text-align:right"><small>Next</small>${esc(next[1])} &rarr;</a>` : "<span></span>"}
    </nav>`;
    const html = `<section class="page-hero"><div class="wrap">
  <div class="crumbs"><a href="index.html">User guide</a>${slug === "index" ? "" : ` / ${esc(label)}`}</div>
  <h1>${esc(meta.heading || meta.title)}</h1>
  ${meta.lead ? `<p class="lead">${meta.lead}</p>` : ""}
</div></section>
<div class="wrap wiki">
${wikiNav(slug)}
<article class="article"><div class="prose">
${body}
${pager}
</div></article>
</div>`;
    writeFileSync(join(root, "wiki", `${slug}.html`), layout({ ...meta, body: html, p: "../", nav: "wiki", canonical: `wiki/${slug}.html`, legacy: true, noindex: true }));
    console.log("built", `wiki/${slug}.html`);
  });
}

function buildSitemap() {
  const urls = sitemapUrls;
  writeFileSync(join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${DOMAIN}/${u}</loc></url>`).join("\n")}
</urlset>
`);
  writeFileSync(join(root, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /src/\nDisallow: /tools/\nSitemap: ${DOMAIN}/sitemap.xml\n`);
  console.log("built sitemap.xml, robots.txt");
}

buildPages();
buildWiki();
buildSitemap();
