# DotWay (닷웨이)

Last updated: 2026-12-26

**FOMC Done. Bonds or Stocks With Your USD Today?**

연준 점도표(FOMC Dot Plot) 기준으로 신규 USD 자금의 ETF 배분과, 이미 보유한 미국채(TLT·IEF·AGG)의 매각·전환 여부를 즉시 판정하는 단일 페이지 서비스입니다.

- **핵심 기능**
  - FOMC 점도표 기준 신규 USD ETF 배분(SGOV·SCHD·GLD) 판정
  - 보유 미국채(TLT·IEF·AGG) 보유 vs 주식 전환 수익 비교 시뮬레이션
  - EN(`/`)·KO(`/ko/`) 이중언어 단일 페이지 계산기
  - 최신 점도표·국채 금리 기준 6시간 자동 갱신

- 배포 목표: https://dotway.yunyun.page (영어 기본 `/`, 한국어 `/ko/`)

## Tech Stack

- **Astro 5** SSG(`output: static`) + **React islands**(`client:load`) — **TypeScript**(strict)
- Chart.js, zod
- Cloudflare Pages(프로젝트 `dot-way`, 도메인 `dotway.yunyun.page`) + GitHub Actions(CI·배포·6h 데이터 동기화)

## Prerequisites & Setup

- Node.js 22 + npm(CI `setup-node` 기준)

```bash
npm ci
npm run dev        # http://localhost:4321
```

환경 변수는 `.env.example` 참조. 실제 값은 GitHub Actions Secrets에만 등록하며 프론트 빌드 env(`PUBLIC_*`)에는 주입하지 않습니다: `FRED_API_KEY`, `GEMINI_API_KEY`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `CF_KV_NAMESPACE_ID`(옵션), `SITE_URL=https://dotway.yunyun.page`. 키 없이 fallback 경로만 확인하려면 `npm run sync:dry`.

## Commands

| 명령어 | 동작 |
|---|---|
| `npm run dev` | 로컬 개발 서버(http://localhost:4321) |
| `npm run test` | 단위 테스트 전체(TC-01~TC-15 Mock 검증, docs/VERIFICATION.md) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check:i18n` / `check:arch` / `check:dist` | en/ko 키 일치·계층 경계·dist SSR 단언(빌드 후) |
| `npm run build` | 정적 빌드 → `dist/` |
| `npm run sync:dry` / `npm run sync` | FRED 폴백+rule_fallback 시황 dry-run / 실제 동기화 |

## Project Structure

- `src/config/` 상수·계수·FOMC 스냅샷·AI 폴백 체인 — `src/core/quant/` 순수 산식 엔진 — `src/services/` 판정 ViewModel·URL 상태·FRED/AI 오케스트레이션 — `src/i18n/` EN(기본)/KO 사전 — `src/ui/` 토큰·스토어·컴포넌트(산식 작성 금지) — `src/layouts/`·`src/pages/`(+`ko/` 미러)·`src/components/`
- `public/` 정적 자산(`favicon.svg`는 헤더 로고·파비콘 공용, `_headers` 엣지 CSP) · `scripts/` 검증·CSP 해시·동기화 · `test/` vitest 단위 테스트 · `docs/` 배포·검증 문서 · `.github/workflows/` CI·배포·6h 동기화

배포 및 Secrets 등록 절차는 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md), TC 매트릭스는 [docs/VERIFICATION.md](docs/VERIFICATION.md)를 보세요.

## Deployment

`main` push → GitHub Actions `deploy.yml`이 게이트(check:i18n → check:arch → typecheck → test → build → check:dist, Secret preflight)를 통과하면 `wrangler pages deploy dist --project-name=dot-way`로 Cloudflare Pages 프로젝트 `dot-way`에 배포됩니다(커스텀 도메인 `dotway.yunyun.page`, DNS CNAME Proxied, zone SSL `Full (Strict)`).
PR은 `ci.yml`(동일 게이트)로 검증하고, 6h cron `sync-6h-data.yml`이 FRED+AI 스냅샷을 자동 커밋·push한 뒤 같은 워크플로 내에서 재배포합니다(bot push는 `[skip ci]`라 `deploy.yml`을 트리거하지 않음). Secrets 등록 절차는 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)를 보세요.

> Informational & Educational Only — Not Financial Advice. 
