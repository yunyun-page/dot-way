import { existsSync, globSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { collectInlineScriptHashes } from './csp-headers.mjs';

const failures = [];

function expectIncludes(file, needle, label) {
  if (!existsSync(file)) {
    failures.push(`${file} missing (${label})`);
    return;
  }
  const text = readFileSync(file, 'utf8');
  if (!text.includes(needle)) failures.push(`${file}: expected ${label} -> ${JSON.stringify(needle)}`);
}

const en = 'dist/index.html';
const ko = 'dist/ko/index.html';

expectIncludes(en, '<html lang="en">', 'en lang');
expectIncludes(ko, '<html lang="ko">', 'ko lang');
expectIncludes(en, 'https://dotway.yunyun.page/"', 'en canonical');
expectIncludes(ko, 'https://dotway.yunyun.page/ko/"', 'ko canonical');
for (const file of [en, ko]) {
  expectIncludes(file, 'hreflang="en"', 'hreflang en');
  expectIncludes(file, 'hreflang="ko"', 'hreflang ko');
  expectIncludes(file, 'hreflang="x-default"', 'hreflang x-default');
  expectIncludes(file, '<title>', 'title');
  expectIncludes(file, 'og:title', 'og title');
  expectIncludes(file, 'FAQPage', 'FAQ JSON-LD');
  expectIncludes(file, 'WebApplication', 'WebApp JSON-LD');
}
expectIncludes(en, 'Bonds or Stocks With Your USD Today', 'en hero title in SSR HTML');
expectIncludes(ko, '지금 내 달러', 'ko hero title in SSR HTML');
expectIncludes(en, 'SGOV', 'en default tickers in SSR HTML');
expectIncludes(ko, 'SGOV', 'ko default tickers in SSR HTML');
function checkSummaryBarWeights(file) {
  if (!existsSync(file)) {
    failures.push(`${file} missing (summary bar weights)`);
    return;
  }
  const text = readFileSync(file, 'utf8');
  const cashMatch = text.match(/<div class="seg-cash num"[^>]*>(\d+)(?:<!--\s*-->)?%<\/div>/);
  const eqMatch = text.match(/<div class="seg-eq num"[^>]*>(\d+)(?:<!--\s*-->)?%<\/div>/);
  const hedgeMatch = text.match(/<div class="seg-hedge num"[^>]*>(\d+)(?:<!--\s*-->)?%<\/div>/);
  if (!cashMatch || !eqMatch || !hedgeMatch) {
    failures.push(`${file}: summary bar segment weights (seg-cash/seg-eq/seg-hedge) missing`);
    return;
  }
  const cash = Number(cashMatch[1]);
  const eq = Number(eqMatch[1]);
  const hedge = Number(hedgeMatch[1]);
  for (const [label, value] of [['cash', cash], ['equities', eq], ['hedgesBonds', hedge]]) {
    if (!Number.isInteger(value) || value < 0 || value > 100) {
      failures.push(`${file}: summary bar ${label} weight out of range (${value})`);
    }
  }
  if (cash + eq + hedge !== 100) {
    failures.push(`${file}: summary bar weights must sum to 100 (got ${cash}+${eq}+${hedge}=${cash + eq + hedge})`);
  }
}

checkSummaryBarWeights(en);
checkSummaryBarWeights(ko);

// security headers (public/_headers + build-generated script-src hashes ship to Cloudflare Pages)
expectIncludes('dist/_headers', 'Content-Security-Policy:', 'CSP header');
expectIncludes('dist/_headers', "default-src 'self'", 'CSP default-src self');
expectIncludes('dist/_headers', "object-src 'none'", 'CSP object-src none');
expectIncludes('dist/_headers', "base-uri 'self'", 'CSP base-uri self');
expectIncludes('dist/_headers', "form-action 'self'", 'CSP form-action self');
expectIncludes('dist/_headers', "frame-ancestors 'none'", 'CSP frame-ancestors none');
expectIncludes('dist/_headers', 'X-Content-Type-Options: nosniff', 'nosniff header');
expectIncludes('dist/_headers', 'Cache-Control: public, max-age=31536000, immutable', 'immutable _astro cache');

if (existsSync('dist/_headers')) {
  const headersRaw = readFileSync('dist/_headers', 'utf8');
  const cspLineMatch = headersRaw.match(/^\s*Content-Security-Policy:\s*(.+)$/m);
  if (!cspLineMatch) {
    failures.push('dist/_headers: missing Content-Security-Policy value');
  } else {
    const cspValue = cspLineMatch[1].trim();
    if (cspValue.length > 2000) {
      failures.push(`dist/_headers: Content-Security-Policy exceeds Cloudflare Pages 2000-char limit (${cspValue.length})`);
    }
    const scriptSrcMatch = cspValue.match(/(?:^|;\s*)script-src\s+([^;]+)/i);
    if (!scriptSrcMatch) {
      failures.push('dist/_headers: Content-Security-Policy missing script-src directive');
    } else {
      const scriptSrcTokens = scriptSrcMatch[1].trim().split(/\s+/);
      if (scriptSrcTokens.includes("'unsafe-inline'")) {
        failures.push("dist/_headers: script-src must not contain 'unsafe-inline'");
      }
      if (!scriptSrcTokens.includes("'self'")) {
        failures.push("dist/_headers: script-src must include 'self'");
      }
      if (!scriptSrcTokens.includes('https://static.cloudflareinsights.com')) {
        failures.push('dist/_headers: script-src must include https://static.cloudflareinsights.com');
      }
      const headerHashes = scriptSrcTokens.filter((token) => /^'sha256-[A-Za-z0-9+/]+=*'$/.test(token));
      const builtHashes = existsSync('dist') ? collectInlineScriptHashes('dist') : [];
      if (builtHashes.length > 0 && headerHashes.length === 0) {
        failures.push("dist/_headers: script-src must include at least one 'sha256-...' hash for inline scripts");
      }
      for (const hash of builtHashes) {
        if (!scriptSrcTokens.includes(hash)) {
          failures.push(`dist/_headers: script-src missing build inline script hash ${hash}`);
        }
      }
    }
  }
}

// no source maps in production output
if (globSync('dist/**/*.map').length > 0) failures.push('dist: source maps must not ship to production');

// per-page SEO: archive titles are unique, 404 is noindex without JSON-LD
const snapshotForDist = JSON.parse(readFileSync('src/config/macroSnapshots/latest.json', 'utf8'));
const briefForDist = JSON.parse(readFileSync('src/config/macroSnapshots/latestBrief.json', 'utf8'));
const fomcYm = snapshotForDist.asOfDate.slice(0, 7);
const briefDate = briefForDist.updatedAt.slice(0, 10);
expectIncludes(`dist/fomc/${fomcYm}/index.html`, `FOMC Snapshot ${fomcYm}`, 'fomc archive own title');
expectIncludes(`dist/brief/${briefDate}/index.html`, `Market Brief ${briefDate}`, 'brief archive own title');
expectIncludes('dist/bond/tlt/index.html', 'TLT Hold vs Switch Calculator', 'TLT bond page unique title');
expectIncludes('dist/bond/ief/index.html', 'IEF Hold vs Switch Calculator', 'IEF bond page unique title');
expectIncludes('dist/bond/agg/index.html', 'AGG Hold vs Switch Calculator', 'AGG bond page unique title');
expectIncludes('dist/index.html', 'href="/privacy/"', 'EN footer privacy link');
expectIncludes('dist/index.html', 'href="/terms/"', 'EN footer terms link');
expectIncludes('dist/ko/index.html', 'href="/ko/privacy/"', 'KO footer privacy link');
expectIncludes('dist/ko/index.html', 'href="/ko/terms/"', 'KO footer terms link');
for (const legal of ['dist/privacy/index.html', 'dist/terms/index.html', 'dist/ko/privacy/index.html', 'dist/ko/terms/index.html']) {
  expectIncludes(legal, '<h1', 'legal page renders heading');
}
for (const [file, homeHref, otherHref, otherLang] of [
  ['dist/privacy/index.html', '/', '/ko/privacy/', 'ko'],
  ['dist/terms/index.html', '/', '/ko/terms/', 'ko'],
  ['dist/ko/privacy/index.html', '/ko/', '/privacy/', 'en'],
  ['dist/ko/terms/index.html', '/ko/', '/terms/', 'en'],
  ['dist/404.html', '/', '/ko/', 'ko'],
]) {
  if (!existsSync(file)) continue;
  const html = readFileSync(file, 'utf8');
  const otherLinkRe = new RegExp(`<a\\b[^>]*href="${otherHref.replace(/\//g, '\\/')}"[^>]*>`, 'i');
  const otherLinkMatch = html.match(otherLinkRe);
  if (!otherLinkMatch) {
    failures.push(`${file}: missing cross-locale link to ${otherHref}`);
  } else {
    if (!new RegExp(`\\blang="${otherLang}"`, 'i').test(otherLinkMatch[0])) {
      failures.push(`${file}: cross-locale link to ${otherHref} missing lang="${otherLang}"`);
    }
    if (!new RegExp(`\\bhreflang="${otherLang}"`, 'i').test(otherLinkMatch[0])) {
      failures.push(`${file}: cross-locale link to ${otherHref} missing hreflang="${otherLang}"`);
    }
  }
  const homeLinkRe = new RegExp(`<a\\b[^>]*href="${homeHref.replace(/\//g, '\\/')}"[^>]*>`, 'i');
  const homeLinkMatch = html.match(homeLinkRe);
  if (homeLinkMatch && /\blang=/i.test(homeLinkMatch[0])) {
    failures.push(`${file}: same-locale home link ${homeHref} should not set lang=`);
  }
}
for (const koPage of [`dist/ko/index.html`, 'dist/ko/bond/tlt/index.html', `dist/ko/fomc/${fomcYm}/index.html`, `dist/ko/brief/${briefDate}/index.html`]) {
  if (existsSync(koPage) && readFileSync(koPage, 'utf8').includes('/ko/ko/')) {
    failures.push(`${koPage}: localized subpath duplicated (/ko/ko/)`);
  }
}
expectIncludes('dist/ko/bond/tlt/index.html', 'href="https://dotway.yunyun.page/ko/bond/tlt/"', 'KO bond canonical trailing slash');
expectIncludes('dist/404.html', 'name="robots" content="noindex, follow"', '404 noindex');
expectIncludes('dist/404.html', '<title>404 — DotWay</title>', '404 own title');
if (existsSync('dist/404.html') && readFileSync('dist/404.html', 'utf8').includes('FAQPage')) {
  failures.push('dist/404.html: JSON-LD must not ship on the noindex 404 page');
}
expectIncludes(en, 'name="twitter:card"', 'twitter card meta');
expectIncludes(en, '<noscript>', 'no-JS fallback note');

// Single DotWay brand mark in header (no hub dual-logo duplicate); CSP must allow the hub corner image origin on header-less pages
for (const file of [en, ko]) {
  const html = readFileSync(file, 'utf8');
  expectIncludes(file, 'dw-service-logo', 'single DotWay service logo in header');
  if (html.includes('dw-hub-logo') || html.includes('href="https://yunyun.page"')) {
    failures.push(`${file}: hub dual-logo must not duplicate the single header brand mark`);
  }
  if (html.includes('dw-hub-corner')) {
    failures.push(`${file}: corner hub link must not appear on header pages`);
  }
}
expectIncludes('dist/_headers', "img-src 'self' data: https://yunyun.page", 'CSP img-src allows yunyun hub logos');
// header-less pages get the small corner hub link instead
expectIncludes('dist/404.html', 'dw-hub-corner', '404 corner hub link');
expectIncludes(`dist/fomc/${fomcYm}/index.html`, 'dw-hub-corner', 'fomc archive corner hub link');
expectIncludes(`dist/brief/${briefDate}/index.html`, 'dw-hub-corner', 'brief archive corner hub link');

// accessibility landmarks and skip link across routes
for (const file of [
  en,
  ko,
  'dist/bond/tlt/index.html',
  'dist/privacy/index.html',
  'dist/ko/privacy/index.html',
  `dist/fomc/${fomcYm}/index.html`,
  `dist/ko/fomc/${fomcYm}/index.html`,
  `dist/brief/${briefDate}/index.html`,
  `dist/ko/brief/${briefDate}/index.html`,
  'dist/404.html',
]) {
  expectIncludes(file, 'class="skip-link" href="#main-content"', 'skip link');
  expectIncludes(file, 'id="main-content"', 'main-content target');
}
for (const file of [en, ko]) {
  expectIncludes(file, '<footer>', 'top-level footer landmark');
}
for (const file of ['dist/404.html', 'dist/privacy/index.html', `dist/fomc/${fomcYm}/index.html`, `dist/brief/${briefDate}/index.html`]) {
  expectIncludes(file, '<nav aria-label=', 'labeled nav landmark around hub corner link');
}

// sitemap + robots
expectIncludes('dist/sitemap.xml', 'hreflang="ko"', 'sitemap hreflang ko');
expectIncludes('dist/sitemap.xml', 'https://dotway.yunyun.page/ko/bond/tlt/', 'sitemap ko bond url');
expectIncludes('dist/sitemap.xml', 'https://dotway.yunyun.page/ko/privacy/', 'sitemap ko legal url');
expectIncludes('dist/robots.txt', 'Sitemap: https://dotway.yunyun.page/sitemap.xml', 'robots sitemap line');

// bundled CSS/JS signals: tabular-nums + bottom-sheet + chart
function walkText(dir) {
  let out = '';
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out += walkText(full);
    else if (/\.(css|js|html)$/.test(entry)) out += readFileSync(full, 'utf8');
  }
  return out;
}
if (existsSync('dist')) {
  const all = walkText('dist');
  if (!all.includes('tabular-nums')) failures.push('dist: tabular-nums missing');
  if (!all.includes('bottom-sheet')) failures.push('dist: bottom-sheet (mobile sheet) missing');
  if (!all.includes('DotWay')) failures.push('dist: DotWay brand missing');
  if (/<script[^>]+src="https:\/\/yunyun\.page/i.test(all)) failures.push('dist: floating yunyun hub widget script must not ship');
} else {
  failures.push('dist/ missing — run npm run build first');
}

if (failures.length) {
  console.error('Dist check FAILED:');
  for (const f of failures) console.error(` - ${f}`);
  process.exit(1);
}
console.log('Dist check OK: SSR HTML, hreflang/canonical, JSON-LD, sitemap, tabular-nums, bottom-sheet present');
