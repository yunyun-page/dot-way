import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HeaderActionBar } from '../src/ui/components/HeaderActionBar';

describe('HeaderActionBar', () => {
  it('renders a named section landmark with freshness chip and both action buttons', () => {
    const html = renderToStaticMarkup(
      createElement(HeaderActionBar, {
        regionLabel: 'Scenario actions',
        freshnessLabel: 'Updated 2026-03-19 · FRED Live',
        shareLabel: 'Share Scenario',
        copyPlanLabel: 'Copy USD Plan',
        onShare: () => {},
        onCopyPlan: () => {},
      }),
    );

    expect(html).toMatch(/^<section\b[^>]*class="dw-action-bar"[^>]*aria-label="Scenario actions"[^>]*>.*<\/section>$/);
    expect(html).toContain('class="dw-action-bar"');
    expect(html).toContain('aria-label="Scenario actions"');
    expect(html).toContain('class="chip num"');
    expect(html).toContain('Updated 2026-03-19 · FRED Live');
    expect(html).toContain('class="btn"');
    expect(html).toContain('Share Scenario');
    expect(html).toContain('class="btn primary"');
    expect(html).toContain('Copy USD Plan');
    expect(html).not.toContain('hide-mobile');
    expect((html.match(/<button/g) ?? []).length).toBe(2);
  });

  it('does not hide header actions or freshness chip via responsive display:none rules in theme.css', () => {
    const css = readFileSync('src/ui/tokens/theme.css', 'utf8');
    expect(css).not.toMatch(/\.dw-header\s+\.hide-mobile\s*\{\s*display:\s*none/);
    expect(css).not.toMatch(/\.dw-header\s+\.chip\s*\{\s*display:\s*none/);
    expect(css).not.toMatch(/\.dw-action-bar[^{]*\{[^}]*display:\s*none/);
    expect(css).toContain('.dw-action-bar');
    expect(css).toMatch(/\.dw-action-bar\s*\{[^}]*position:\s*static/);
    expect(css).toMatch(/\.dw-action-bar\s*\{[^}]*flex-wrap:\s*wrap/);
  });
});
