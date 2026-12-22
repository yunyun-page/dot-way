import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

function loadWorkflow(path: string): Record<string, any> {
  return parse(readFileSync(path, 'utf8')) as Record<string, any>;
}

describe('TC-12 GitHub Actions pipeline structure (mock/no-key validation)', () => {
  it('ci.yml runs on PRs with tests before build', () => {
    const wf = loadWorkflow('.github/workflows/ci.yml');
    expect(wf.on?.pull_request?.branches).toContain('main');
    const steps = wf.jobs.ci.steps.map((s: any) => String(s.run ?? s.name ?? ''));
    const text = steps.join('\n');
    expect(text).toContain('npm run test');
    expect(text).toContain('npm run build');
    expect(text.indexOf('npm run test')).toBeLessThan(text.indexOf('npm run build'));
  });

  it('deploy.yml tests before wrangler deploy and targets the dot-way project', () => {
    const raw = readFileSync('.github/workflows/deploy.yml', 'utf8');
    const wf = loadWorkflow('.github/workflows/deploy.yml');
    expect(wf.on?.push?.branches).toContain('main');
    const stepText = wf.jobs.deploy.steps.map((s: any) => `${s.name ?? ''} ${s.run ?? ''} ${s.with?.command ?? ''}`).join('\n');
    expect(stepText.indexOf('npm run test')).toBeLessThan(stepText.indexOf('pages deploy dist --project-name=dot-way'));
    expect(raw).toContain('secrets.CLOUDFLARE_API_TOKEN');
    expect(raw).toContain('secrets.CLOUDFLARE_ACCOUNT_ID');
  });

  it('sync-6h-data.yml is scheduled every 6h off-peak with a timeout and redeploys in-workflow after committing', () => {
    const raw = readFileSync('.github/workflows/sync-6h-data.yml', 'utf8');
    const wf = loadWorkflow('.github/workflows/sync-6h-data.yml');
    const schedules = wf.on?.schedule as Array<{ cron: string }>;
    expect(schedules?.map((s) => s.cron)).toContain('17 */6 * * *');
    expect(wf.jobs.sync['timeout-minutes']).toBe(20);
    expect(raw).toContain('npm run sync');
    expect(raw).toContain('git push');
    expect(raw).toContain('wrangler pages deploy dist --project-name=dot-way');
    expect(raw).toContain('secrets.FRED_API_KEY');
    expect(raw).toContain('secrets.GEMINI_API_KEY');
    expect(raw).not.toContain('OPENROUTER_API_KEY');
    expect(raw).not.toContain('PROVIDER_A_API_KEY');
    expect(raw).not.toContain('PROVIDER_B_API_KEY');
  });

  it('sync-6h-data.yml isolates Cloudflare Pages redeploy from contents:write and uses lockfile-pinned wrangler', () => {
    const raw = readFileSync('.github/workflows/sync-6h-data.yml', 'utf8');
    const wf = loadWorkflow('.github/workflows/sync-6h-data.yml');
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { devDependencies?: Record<string, string> };

    expect(pkg.devDependencies?.wrangler).toMatch(/^\d+\.\d+\.\d+$/);
    expect(wf.permissions?.contents).toBe('read');
    expect(wf.jobs.sync.permissions?.contents).toBe('write');
    expect(wf.jobs.redeploy.needs).toBe('sync');
    expect(wf.jobs.redeploy.if).toBe("needs.sync.outputs.changed == 'true'");
    expect(wf.jobs.redeploy.permissions?.contents).toBe('read');

    const checkoutStep = wf.jobs.redeploy.steps.find((s: any) => String(s.uses ?? '').startsWith('actions/checkout@'));
    expect(checkoutStep?.with?.['persist-credentials']).toBe(false);
    expect(checkoutStep?.with?.ref).toBe('${{ needs.sync.outputs.sha }}');
    expect(raw).toContain('npx --no-install wrangler pages deploy dist --project-name=dot-way');
  });

  it('public/_headers ships CSP + hardened response headers and immutable asset caching', () => {
    const raw = readFileSync('public/_headers', 'utf8');
    expect(raw).toContain("Content-Security-Policy:");
    expect(raw).toContain("default-src 'self'");
    expect(raw).toContain("object-src 'none'");
    expect(raw).toContain("frame-ancestors 'none'");
    expect(raw).toContain('X-Content-Type-Options: nosniff');
    expect(raw).toContain('max-age=15552000; includeSubDomains');
    expect(raw).toContain('/_astro/*');
    expect(raw).toContain('max-age=31536000, immutable');
    // Narrow allow-list for the fonts + Cloudflare Web Analytics the site actually loads.
    // Inline script hashes are injected into dist/_headers at build time.
    expect(raw).toContain("script-src 'self' https://static.cloudflareinsights.com");
    expect(raw).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(raw).toContain("style-src 'self' 'unsafe-inline' https://fonts.googleapis.com");
    expect(raw).toContain("font-src 'self' data: https://fonts.gstatic.com");
    expect(raw).toContain("connect-src 'self' https://cloudflareinsights.com");
    expect(raw).not.toMatch(/default-src[^;]*\*/);
    expect(raw).not.toMatch(/script-src[^;]*\*/);
    // hub dual-logo images load from yunyun.page
    expect(raw).toContain("img-src 'self' data: https://yunyun.page");
  });

  it('deploy and sync-redeploy workflows run check:dist before shipping dist', () => {
    for (const path of ['.github/workflows/deploy.yml', '.github/workflows/sync-6h-data.yml']) {
      const raw = readFileSync(path, 'utf8');
      expect(raw).toContain('npm run check:dist');
      expect(raw.indexOf('npm run check:dist')).toBeLessThan(raw.indexOf('--project-name=dot-way'));
    }
  });

  it('no workflow exposes API keys as public env vars or hard-codes key material', () => {
    for (const path of ['.github/workflows/ci.yml', '.github/workflows/deploy.yml', '.github/workflows/sync-6h-data.yml']) {
      const raw = readFileSync(path, 'utf8');
      expect(raw).not.toMatch(/(NEXT_PUBLIC_|VITE_|PUBLIC_)[A-Z_]*(KEY|TOKEN|SECRET)/);
      expect(raw).not.toMatch(/sk-[A-Za-z0-9]|AIza[0-9A-Za-z_-]{10,}/);
    }
  });

  it('all workflows pin GitHub Actions to 40-char commit SHAs, disable persist-credentials where unused, and configure Dependabot', () => {
    const usesLineRegex = /^\s*-?\s*uses:\s+\S+@[0-9a-f]{40}\s+#\s+v\d+(?:\.\d+)*\s*$/;
    for (const path of ['.github/workflows/ci.yml', '.github/workflows/deploy.yml', '.github/workflows/sync-6h-data.yml']) {
      const raw = readFileSync(path, 'utf8');
      const usesLines = raw.split('\n').filter((line) => line.includes('uses:'));
      expect(usesLines.length).toBeGreaterThan(0);
      for (const line of usesLines) {
        expect(line).toMatch(usesLineRegex);
      }

      const wf = loadWorkflow(path);
      for (const [jobName, job] of Object.entries(wf.jobs) as Array<[string, { steps: Array<Record<string, any>> }]>) {
        const checkoutSteps = job.steps.filter((s) => typeof s.uses === 'string' && s.uses.startsWith('actions/checkout@'));
        expect(checkoutSteps).toHaveLength(1);
        if (path.endsWith('sync-6h-data.yml')) {
          if (jobName === 'redeploy') {
            expect(checkoutSteps[0].with?.['persist-credentials']).toBe(false);
          } else {
            expect(checkoutSteps[0].with?.['persist-credentials']).not.toBe(false);
          }
        } else {
          expect(checkoutSteps[0].with?.['persist-credentials']).toBe(false);
        }
      }
    }

    const dependabot = loadWorkflow('.github/dependabot.yml');
    expect(dependabot.version).toBe(2);
    expect(dependabot.updates).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          'package-ecosystem': 'github-actions',
          directory: '/',
          schedule: expect.objectContaining({ interval: 'weekly' }),
        }),
      ]),
    );
  });
});
