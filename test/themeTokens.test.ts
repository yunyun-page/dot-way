import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const themeCss = readFileSync('src/ui/tokens/theme.css', 'utf8');

function extractBlock(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
  if (!match) throw new Error(`Block not found for selector: ${selector}`);
  return match[1]!;
}

function getToken(block: string, tokenName: string): string {
  const match = block.match(new RegExp(`${tokenName}:\\s*([^;]+);`));
  if (!match) throw new Error(`Token ${tokenName} not found`);
  return match[1]!.trim();
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace(/^#/, '');
  const num = Number.parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex: string): number {
  const channels = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('theme.css WCAG control tokens and focus outlines', () => {
  const lightBlock = extractBlock(themeCss, ':root');
  const darkBlock = extractBlock(themeCss, '[data-theme="dark"]');

  it('meets >= 3.0:1 contrast for input borders (--border-strong) against --card in light and dark themes', () => {
    const lightCard = getToken(lightBlock, '--card');
    const lightBorderStrong = getToken(lightBlock, '--border-strong');
    const darkCard = getToken(darkBlock, '--card');
    const darkBorderStrong = getToken(darkBlock, '--border-strong');

    expect(contrastRatio(lightBorderStrong, lightCard)).toBeGreaterThanOrEqual(3.0);
    expect(contrastRatio(darkBorderStrong, darkCard)).toBeGreaterThanOrEqual(3.0);
  });

  it('keeps --track unchanged and provides dedicated --slider-track with >= 3.0:1 contrast against --card and --text', () => {
    expect(getToken(lightBlock, '--track')).toBe('#EDF1F5');
    expect(getToken(darkBlock, '--track')).toBe('#1E293B');

    const lightCard = getToken(lightBlock, '--card');
    const lightText = getToken(lightBlock, '--text');
    const lightSliderTrack = getToken(lightBlock, '--slider-track');

    const darkCard = getToken(darkBlock, '--card');
    const darkText = getToken(darkBlock, '--text');
    const darkSliderTrack = getToken(darkBlock, '--slider-track');

    expect(contrastRatio(lightSliderTrack, lightCard)).toBeGreaterThanOrEqual(3.0);
    expect(contrastRatio(lightSliderTrack, lightText)).toBeGreaterThanOrEqual(3.0);
    expect(contrastRatio(darkSliderTrack, darkCard)).toBeGreaterThanOrEqual(3.0);
    expect(contrastRatio(darkSliderTrack, darkText)).toBeGreaterThanOrEqual(3.0);
  });

  it('applies var(--slider-track) to range slider tracks', () => {
    const rangeRule = extractBlock(themeCss, 'input[type="range"]');
    const mozTrackRule = extractBlock(themeCss, 'input[type="range"]::-moz-range-track');

    expect(rangeRule).toContain('var(--slider-track)');
    expect(rangeRule).not.toContain('var(--track)');
    expect(mozTrackRule).toContain('var(--slider-track)');
    expect(mozTrackRule).not.toContain('var(--track)');
  });

  it('does not suppress native focus outlines on text and number inputs', () => {
    const focusRule = extractBlock(themeCss, 'input[type="number"]:focus, input[type="text"]:focus');
    expect(focusRule).not.toMatch(/outline\s*:\s*(none|0)/i);
    expect(focusRule).toContain('border-color: var(--brand)');

    const focusVisibleRule = extractBlock(themeCss, ':focus-visible');
    expect(focusVisibleRule).toContain('outline: 2px solid var(--brand)');
  });

  it('defines forced-colors: active rules for focus outlines and range sliders', () => {
    const forcedColorsMatch = themeCss.match(/@media\s*\(forced-colors:\s*active\)\s*\{([\s\S]*?)\n\}/);
    expect(forcedColorsMatch).not.toBeNull();
    const forcedBlock = forcedColorsMatch![1]!;

    expect(forcedBlock).toContain('Highlight');
    expect(forcedBlock).toMatch(/CanvasText|ButtonBorder/);
    expect(forcedBlock).toContain('ButtonText');
    expect(forcedBlock).toContain('Canvas');
  });
});
