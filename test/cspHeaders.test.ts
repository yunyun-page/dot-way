import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  collectInlineScriptHashes,
  extractInlineScriptHashes,
  rewriteHeadersCsp,
} from '../scripts/csp-headers.mjs';

function sha256Token(code: string): string {
  return `'sha256-${createHash('sha256').update(code, 'utf8').digest('base64')}'`;
}

describe('CSP script-src hash generation', () => {
  it('extracts exact whitespace-preserving hashes for executable inline scripts only', () => {
    const inlineClassic = '\n  window.theme = "dark";\n';
    const inlineModule = 'console.log("module");';
    const inlineJsMime = 'console.log("js");';
    const html = [
      '<!doctype html><html><head>',
      `<script>${inlineClassic}</script>`,
      `<script type="module">${inlineModule}</script>`,
      `<script type="text/javascript; charset=utf-8">${inlineJsMime}</script>`,
      '<script src="/_astro/client.js">ignored fallback</script>',
      '<script type="application/ld+json">{"@type":"FAQPage"}</script>',
      '<script type="application/json">{"a":1}</script>',
      '<script></script>',
      '</head><body></body></html>',
    ].join('');

    expect(extractInlineScriptHashes(html)).toEqual(
      [sha256Token(inlineClassic), sha256Token(inlineModule), sha256Token(inlineJsMime)].sort(),
    );
  });

  it('collects and deduplicates hashes across nested HTML files', () => {
    const dir = mkdtempSync(join(tmpdir(), 'dotway-csp-'));
    try {
      mkdirSync(join(dir, 'bond', 'tlt'), { recursive: true });
      writeFileSync(join(dir, 'index.html'), '<script>var a=1;</script><script>var b=2;</script>');
      writeFileSync(
        join(dir, 'bond', 'tlt', 'index.html'),
        '<script>var a=1;</script><script type="application/ld+json">{"x":1}</script>',
      );
      expect(collectInlineScriptHashes(dir)).toEqual(
        [sha256Token('var a=1;'), sha256Token('var b=2;')].sort(),
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('rewrites script-src with hashes, strips unsafe-inline from script-src only, and is idempotent', () => {
    const headers = [
      '/*',
      '  X-Frame-Options: DENY',
      "  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
      '',
      '/_astro/*',
      '  Cache-Control: public, max-age=31536000, immutable',
      '',
    ].join('\n');

    const hashes = [sha256Token('b'), sha256Token('a')];
    const once = rewriteHeadersCsp(headers, hashes);
    const twice = rewriteHeadersCsp(once, hashes);

    expect(once).toBe(twice);
    expect(once).toContain(
      `script-src 'self' ${[...hashes].sort().join(' ')} https://static.cloudflareinsights.com;`,
    );
    expect(once).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(once).toContain("style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;");
    expect(once).toContain("frame-ancestors 'none'");
    expect(once).toContain('Cache-Control: public, max-age=31536000, immutable');
  });

  it('rewrites CRLF (_headers) content from Windows checkouts without losing the CSP line', () => {
    const headers = [
      '/*',
      '  X-Frame-Options: DENY',
      "  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; object-src 'none'",
      '',
    ].join('\r\n');

    const rewritten = rewriteHeadersCsp(headers, [sha256Token('a')]);
    expect(rewritten).not.toContain('unsafe-inline');
    expect(rewritten).toContain(sha256Token('a'));
    expect(rewritten).toContain('object-src \'none\'');
  });

  it('throws if Content-Security-Policy or script-src is missing or exceeds 2000 chars', () => {
    expect(() => rewriteHeadersCsp('/*\n  X-Frame-Options: DENY\n', [])).toThrow(
      /No Content-Security-Policy/,
    );
    expect(() =>
      rewriteHeadersCsp("/*\n  Content-Security-Policy: default-src 'self'\n", []),
    ).toThrow(/missing a script-src/);

    const hugeHashes = Array.from({ length: 45 }, (_, i) => sha256Token(`script-${i}`));
    expect(() =>
      rewriteHeadersCsp(
        "/*\n  Content-Security-Policy: default-src 'self'; script-src 'self'\n",
        hugeHashes,
      ),
    ).toThrow(/2000-char limit/);
  });
});
