Last updated: 2026-12-26 | Base commit: dae498d

# DotWay AGENTS.md — 프로젝트 지도 (에이전트용)

## 1. Project Overview
DotWay(닷웨이)는 FOMC 점도표 기준 신규 USD 자금의 ETF 배분과 보유 미국채(TLT·IEF·AGG)의 매각·전환 여부를 즉시 판정하는 단일 페이지 서비스입니다.
스택: Astro SSG(`output: static`) + React islands(`client:load`) + TypeScript, Chart.js, Cloudflare Pages(`dot-way` 프로젝트, 도메인 `dotway.yunyun.page`), GitHub Actions CI/CD·6h 데이터 동기화.

## 2. Directory Map
| 경로 | 역할 |
|---|---|
| `.github/workflows/` | `ci.yml`(PR), `deploy.yml`(main push), `sync-6h-data.yml`(cron `17 */6 * * *` 자동 커밋+재배포) |
| `docs/` | `DEPLOYMENT.md`(배포·Secret 체크리스트), `VERIFICATION.md`(TC-01~TC-15 매트릭스) |
| `public/` | 정적 자산: `favicon.svg`(헤더 로고·파비콘 공용), `robots.txt`, `_headers`(엣지 헤더·CSP) |
| `scripts/` | 검증(`check-i18n/arch/dist.mjs`), CSP 해시 통합(`csp-headers.mjs`), 동기화 진입점(`syncMacroAndBrief.ts`) |
| `src/config/` | 상수·계수(`quantParams.ts`), AI 폴백 체인(`aiConfig.ts`), 사이트 상수(`siteConfig.ts`), 커밋 스냅샷(`macroSnapshots/`) |
| `src/core/quant/` | 순수 산식 엔진(UI/i18n/API 의존 없음) |
| `src/i18n/` | EN(기본)/KO 사전, 키 일치 강제 |
| `src/layouts/` | `BaseLayout.astro`(공유 head·body 래퍼, 파비콘 link) |
| `src/pages/` | 정적 라우트: en 기본 + `ko/` 미러, `[ticker]/[date]/[ym]` 동적 |
| `src/services/` | 판정 ViewModel, URL 상태, FRED/AI 오케스트레이션 |
| `src/ui/` | 토큰·스토어·React 컴포넌트(산식 작성 금지) |
| `src/components/` | `LegalDocument.astro`(약관·개인정보 body) |
| `test/` | vitest 단위 테스트 16파일(`test/**/*.test.ts`, 환경 node) |
| `.stitch/` | Stitch 디자인 export(읽기 전용) |

## 3. Core Entry Points
- `src/pages/index.astro` / `src/pages/ko/index.astro` — EN/KO 홈; `DotWayAppEn`/`DotWayAppKo client:load` 마운트
- `src/pages/bond/[ticker].astro` — 채권 계산 페이지(초기 `initialBond` prop)
- `src/pages/sitemap.xml.ts` — sitemap 생성 엔드포인트
- `src/layouts/BaseLayout.astro` — 모든 페이지 래퍼(head meta·JSON-LD·`/favicon.svg` icon link)
- `src/ui/components/DotWayApp.tsx` + `DotWayAppEn.tsx`/`DotWayAppKo.tsx` — 단일 로케일 사전 분리 인터랙티브 island(헤더 브랜드 마크 포함)
- `scripts/syncMacroAndBrief.ts` — 6h FRED+AI 브리프 동기화 진입점(`--dry-run` 지원)
- `scripts/csp-headers.mjs` + `astro.config.mjs` — 빌드 시 `dist/_headers` CSP sha256 해시 주입
- `.github/workflows/ci.yml`, `deploy.yml`, `sync-6h-data.yml` — 파이프라인 정의
- `public/_headers` — 엣지 보안 헤더·CSP 원본

## 4. Commands (package.json scripts 기준)
| 명령어 | 동작 |
|---|---|
| `npm ci` | 의존성 설치(lockfile 전용) |
| `npm run dev` | 로컬 개발 서버(`astro dev`, http://localhost:4321) |
| `npm run preview` | 빌드 산출물 프리뷰 |
| `npm run build` | 정적 빌드 → `dist/`(`sourcemap: false`) |
| `npm run test` | `vitest run` 단위 테스트 전체 |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check:i18n` | en/ko 사전 키 일치 검증 |
| `npm run check:arch` | 4계층 경계 검증 |
| `npm run check:dist` | `dist/` SSR 단언 검사(빌드 후 실행) |
| `npm run verify` | 정적 검증+단위 테스트+빌드+`check:dist` 일괄 실행 |
| `npm run test:e2e` | `playwright test` E2E 검증(빌드 후 실행) |
| `npm run sync` / `npm run sync:dry` | FRED+AI 브리프 동기화(dry-run은 키 없이 fallback 확인) |

CI 게이트 순서(PR): `check:i18n`·`check:arch`·`typecheck`·`test`(병렬) → `build` → `check:dist` → `test:e2e`. (main push 배포: `check:i18n` → `check:arch` → `typecheck` → `test` → `build` → `check:dist`.)

## 5. Do Not Scan / Do Not Edit
- 순회 금지(빌드·캐시·대용량): `node_modules/`, `.git/`, `dist/`, `build/`, `.next/`, `.astro/`, `target/`, `coverage/`, `.wrangler/`
- 수정 금지: `package-lock.json`(lockfile, npm 전용), `.env`/`.env.*`(민감, 커밋 금지), `.stitch/`(Stitch export, base64 미디어 포함), `reports/`(감사 리포트 산출물)
- Secret은 GitHub Actions Secrets에만 등록(`docs/DEPLOYMENT.md`); 프론트 빌드 env(`PUBLIC_*`) 주입 금지

## 6. Key Conventions & Gotchas
- **계층 경계**(`scripts/check-arch.mjs` 강제): `core/quant`는 `ui|i18n|services|react|astro`·`macroFeedService`·`briefService` import 금지; `ui`는 `core/quant` import·`Math.*`·`calcAllocation|simulateSplit|calcBondReturn` 직접 호출·한글 copy 금지; `services`는 react/chart.js/astro/UI import 금지.
- **i18n**: EN 기본, KO 미러, `check-i18n`이 키 집합 동일 강제; UI 한글 하드코딩 금지(사전 사용).
- **라인엔딩**: `.gitattributes`상 `public/_headers`, `*.yml`, `*.yaml`는 `eol=lf` 고정. CRLF 체크아웃 시 `scripts/csp-headers.mjs` 해시 주입과 workflow pin 테스트가 Windows에서 깨짐.
- **CSP**(`public/_headers`): `script-src 'self' https://static.cloudflareinsights.com` + 빌드 인라인 스크립트 sha256 해시, `unsafe-inline` 금지; `img-src 'self' data: https://yunyun.page`(허브 로고 origin 허용 필수); `font-src 'self' data: https://fonts.gstatic.com`.
- **브랜드 마크**: 헤더는 단일 DotWay 마크(`dw-service-logo`, src `/favicon.svg`)만. 허브 링크(`dw-hub-logo`/`https://yunyun.page`)와 코너(`dw-hub-corner`)는 헤더리스 페이지(404·fomc·brief 아카이브)에만. 체크: `scripts/check-dist.mjs`.
- **스냅샷**: `src/config/macroSnapshots/latest.json`·`latestBrief.json`은 6h cron bot(`chore(data): ... [skip ci]`)이 자동 커밋·push하므로 수동 수정은 다음 동기화에서 덮어쓰임. bot push는 `[skip ci]`라 `deploy.yml`을 트리거하지 않음(재배포는 sync 워크플로 내부에서 실행).
- **배포 전제**: `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` Secret 없으면 `deploy.yml` preflight가 에러로 배포 차단(의도된 동작).
- **테마**: `localStorage dotway-theme`(dark/light) 첫 페인트 전 `data-theme` 적용; theme-color `#F6F8FA`(light)/`#0B1220`(dark).
- **Node**: CI Node 22(`setup-node`), npm cache 사용. `dist/`는 gitignored — 배포는 워크플로가 처리.
- **DotWayApp island props**: `locale/currentPath/snapshot/brief/ranges`(bond 페이지는 `initialBond` 추가), `client:load`.
