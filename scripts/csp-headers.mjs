import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLOUDFLARE_HEADER_VALUE_LIMIT = 2000;

const EXECUTABLE_SCRIPT_TYPES = new Set([
  '',
  'module',
  'importmap',
  'speculationrules',
  'text/javascript',
  'application/javascript',
  'text/ecmascript',
  'application/ecmascript',
  'text/javascript1.0',
  'text/javascript1.1',
  'text/javascript1.2',
  'text/javascript1.3',
  'text/javascript1.4',
  'text/javascript1.5',
  'text/jscript',
  'text/livescript',
  'text/x-ecmascript',
  'text/x-javascript',
  'application/x-ecmascript',
  'application/x-javascript',
]);

function isExecutableInlineScript(attrs) {
  if (/\bsrc\s*=/i.test(attrs)) return false;
  const typeMatch = attrs.match(/\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  if (!typeMatch) return true;
  const rawType = typeMatch[1] ?? typeMatch[2] ?? typeMatch[3] ?? '';
  const mimeType = rawType.split(';')[0].trim().toLowerCase();
  return EXECUTABLE_SCRIPT_TYPES.has(mimeType);
}

/**
 * Extracts unique, sorted CSP `'sha256-...'` tokens for all executable inline
 * `<script>` blocks in an HTML string.
 */
export function extractInlineScriptHashes(html) {
  const hashes = new Set();
  const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptRegex.exec(html)) !== null) {
    const [, attrs, body] = match;
    if (!body || !isExecutableInlineScript(attrs)) continue;
    const digest = createHash('sha256').update(body, 'utf8').digest('base64');
    hashes.add(`'sha256-${digest}'`);
  }
  return [...hashes].sort();
}

function walkHtmlFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...walkHtmlFiles(fullPath));
    } else if (entry.endsWith('.html')) {
      files.push(fullPath);
    }
  }
  return files;
}

/**
 * Scans all `.html` files under `distDir` and returns unique, sorted CSP
 * `'sha256-...'` tokens for every executable inline `<script>` block.
 */
export function collectInlineScriptHashes(distDir) {
  const hashes = new Set();
  for (const htmlFile of walkHtmlFiles(distDir)) {
    const html = readFileSync(htmlFile, 'utf8');
    for (const hash of extractInlineScriptHashes(html)) {
      hashes.add(hash);
    }
  }
  return [...hashes].sort();
}

/**
 * Rewrites the `script-src` directive inside `Content-Security-Policy` lines of
 * a Cloudflare Pages `_headers` file to remove `'unsafe-inline'` and include
 * the provided `'sha256-...'` hashes.
 */
export function rewriteHeadersCsp(headersContent, hashes) {
  let updatedCount = 0;
  // Normalize CRLF (e.g. Windows checkouts of `public/_headers`) so the
  // line-anchored CSP regex matches; output keeps LF line endings.
  const lines = headersContent.replace(/\r\n/g, '\n').split('\n');
  const nextLines = lines.map((line) => {
    const cspMatch = line.match(/^(\s*Content-Security-Policy:\s*)(.+)$/);
    if (!cspMatch) return line;

    const [, prefix, policy] = cspMatch;
    let foundScriptSrc = false;
    const directives = policy.split(';').map((rawDirective) => {
      const trimmed = rawDirective.trim();
      if (!/^script-src(?:\s|$)/i.test(trimmed)) return rawDirective;

      foundScriptSrc = true;
      const tokens = trimmed.split(/\s+/);
      const directiveName = tokens[0];
      const existingSources = tokens
        .slice(1)
        .filter((token) => token !== "'unsafe-inline'" && !/^'sha256-[A-Za-z0-9+/]+=*'$/.test(token));

      const uniqueHashes = [...new Set(hashes)].sort();
      const selfIdx = existingSources.indexOf("'self'");
      const nextSources =
        selfIdx >= 0
          ? [
              ...existingSources.slice(0, selfIdx + 1),
              ...uniqueHashes,
              ...existingSources.slice(selfIdx + 1),
            ]
          : [...uniqueHashes, ...existingSources];

      const leadingWhitespace = rawDirective.match(/^\s*/)?.[0] ?? '';
      return `${leadingWhitespace}${[directiveName, ...nextSources].join(' ')}`;
    });

    if (!foundScriptSrc) {
      throw new Error('Content-Security-Policy header is missing a script-src directive');
    }

    const nextPolicy = directives.join(';');
    if (nextPolicy.length > CLOUDFLARE_HEADER_VALUE_LIMIT) {
      throw new Error(
        `Content-Security-Policy header exceeds Cloudflare Pages ${CLOUDFLARE_HEADER_VALUE_LIMIT}-char limit (${nextPolicy.length} chars)`,
      );
    }

    updatedCount += 1;
    return `${prefix}${nextPolicy}`;
  });

  if (updatedCount === 0) {
    throw new Error('No Content-Security-Policy header found in _headers');
  }

  return nextLines.join('\n');
}

/**
 * Astro integration that computes SHA-256 hashes for all static executable
 * inline `<script>` elements in the build output and writes them into
 * `dist/_headers` without `'unsafe-inline'`.
 */
export function cspScriptHashesIntegration() {
  return {
    name: 'dotway-csp-script-hashes',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const headersPath = join(distDir, '_headers');
        if (!existsSync(headersPath)) {
          throw new Error(`Expected ${headersPath} to exist after build`);
        }
        const hashes = collectInlineScriptHashes(distDir);
        const rawHeaders = readFileSync(headersPath, 'utf8');
        const updatedHeaders = rewriteHeadersCsp(rawHeaders, hashes);
        writeFileSync(headersPath, updatedHeaders, 'utf8');
        logger.info(`Injected ${hashes.length} script-src SHA-256 hash(es) into dist/_headers`);
      },
    },
  };
}
