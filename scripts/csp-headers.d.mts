import type { AstroIntegration } from 'astro';

export function extractInlineScriptHashes(html: string): string[];
export function collectInlineScriptHashes(distDir: string): string[];
export function rewriteHeadersCsp(headersContent: string, hashes: string[]): string;
export function cspScriptHashesIntegration(): AstroIntegration;
