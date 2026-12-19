# [dot-way] Step 4 검수 리포트: 성능·호환성·SEO·보안

> v2 프롬프트 파일(step4_perf_seo_security_audit_prompt_v2.md.docx)은 제목·역할만 있는 스텁이어서 v1 본문 기준 + v2 프로젝트명 자동 추출·정규화 규칙을 적용해 실행함. project_name=dot-way (package.json name / remote 저장소명).

- **최종 판정:** No-Go (Blocker 1건 — 필수 법적 고지 누락)
- **검수 기준:** `main @ 9efc766` / `npm run build`(Pass, 13 pages) · `npm audit`(exit 1) · 생산 헤더 실측(curl.exe -sI)
- **저장 파일:** `reports/dot-way_step4_report.md`
- **요약:** (Blocker 1건, Major 4건, Minor 3건, 확인 불가 4건 — 개인정보처리방침·이용약관 페이지/링크 0건(Blocker), 의존성 취약점 11건(critical 3·high 3, 런타임 비노출 빌드/개발 도구), og:image 누락, CSP가 Google Fonts·Cloudflare Insights 차단 및 script-src unsafe-inline, JS 번들 450KB(raw)/148KB(gzip).)

## 1. 보안 및 비기능 결함 목록

| ID | 심각도 | 분류 | 위치 (`파일:라인`) | 원문 코드 인용 | 영향 / 공격·장애 경로 | 권고 조치 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| S4-01 | Blocker | 법무 | src/layouts/BaseLayout.astro:28-78 (footer/링크 없음), repo 전체 grep `privacy\|terms\|개인정보\|이용약관` = 0 matches (src), 생산 HTML legal links 0 | 면책만 존재("Informational & Educational Only — Not Financial Advice", README.md:33) | 개인정보 처리·이용약관 고지 부재 — 부모 허브(yunyun.page)에는 /privacy·/terms 존재하나 dotway 자체 미연결 | 푸터에 개인정보처리방침·이용약관 링크 연결(허브 페이지 또는 자체 페이지) |
| S4-02 | Major | 보안(의존성) | package.json:20-33, `npm audit` 결과 11 vulnerabilities (1 low, 4 moderate, 3 high, 3 critical) | critical: astro `*` (GHSA-j687-52p2-xcff XSS define:vars, GHSA-xr5h-phrj-8vxv, GHSA-jrpj-wcv7-9fh9), tinypool<=2.1.1 (GHSA-5gmw-xhrv-c9v3, GHSA-85c8-ppgw-ccpr prototype pollution→RCE), vitest 0.0.95-4.1.10 (GHSA-82fw-gwwq-j7x9). high: sharp<=0.35.5-rc.1 (CVE-2026-33327 등 libvips/libheif), zod<4.6.6 (GHSA-mrhx-c7xc-m3w5), zod-to-ts<=1.2.0 | 전부 빌드/개발 도구 경로(정적 산출물 output:'static', astro.config.mjs:7)로 브라우저 런타임 비노출 — 단 CI/빌드 환경 공급망 리스크 및 zod는 동기화 스크립트 입력 검증에 사용 | astro 7.x·vitest 5.x·zod 4.6.7 메이저 업그레이드 계획 수립(코드 수정은 운영자 판단) |
| S4-03 | Major | 보안(CSP) | public/_headers:7 `Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; … font-src 'self' data:` vs BaseLayout.astro:50 fonts.googleapis.com link | 생산 브라우저 콘솔 error: "Loading the stylesheet 'https://fonts.googleapis.com/css2?…' violates … style-src 'self' 'unsafe-inline' … blocked", "Loading the script 'https://static.cloudflareinsights.com/beacon…' violates … script-src … blocked" | 웹폰트 전면 차단(브랜드 타이포 상실), Cloudflare RUM 미수집, `'unsafe-inline'` script 허용으로 XSS 완화 효과 약화 | CSP에 fonts.googleapis.com·fonts.gstatic.com·static.cloudflareinsights.com 허용 또는 self-host, script-src nonce/hash로 unsafe-inline 제거 |
| S4-04 | Major | SEO | src/layouts/BaseLayout.astro:55-64 (og:type/site_name/locale/url/title/description/twitter:card/title/description만 존재) | 생산 HTML head `og:image` 0건, `twitter:image` 0건 (`twitter:card`=summary) | SNS 공유 시 카드 이미지·리치 프리뷰 미노출 | og:image(1200×630) 및 twitter:image 추가 |
| S4-05 | Major | 성능(번들) | dist/_astro/*.js 실측 | client.C5RI7xnT.js 210.5KB raw/65.5KB gzip, chart.CmkDpyHg.js 180.1KB/62.8KB gzip, DotWayApp 60.3KB/20.1KB gzip, CSS 21.5KB/5.4KB gzip — JS 합 450KB raw / 148KB gzip | 단일 페이지 대비 대형 JS(Chart.js 180KB + React 210KB) — LCP/INP 저해 가능 | Chart.js lazy/dynamic import, 미사용 의존성 제거, 코드 스플리팅 |
| S4-06 | Minor | SEO(중복 메타) | src/pages/bond/[ticker].astro:18 `<Layout locale="en" path={/bond/${ticker}}>` (title/description prop 미지정), src/pages/ko/bond/[ticker].astro 동일 | /bond/tlt·/bond/ief·/bond/agg 의 <title> 이 홈과 동일("DotWay | Fed Dot Plot USD Asset Allocation & TLT Sell Calculator"), description 동일 | 3개 인덱싱 페이지 제목·설명 중복 | 페이지별 고유 title/description 지정 |
| S4-07 | Minor | 보안(헤더 정합) | public/_headers:6 `Strict-Transport-Security: max-age=31536000; includeSubDomains` vs 생산 응답 실측 | 생산 응답 `Strict-Transport-Security: max-age=15552000; includeSubDomains` (31536000 아님) | 파일 설정과 실응답 불일치(Cloudflare 존 HSTS 설정이 덮어쓰는 것으로 추정) — 정책 혼선 | Cloudflare 존 HSTS와 _headers 값 정렬 |
| S4-08 | Minor | 성능(폰트) | src/layouts/BaseLayout.astro:50 | Google Fonts 4개 패밀리(Inter·Newsreader·Noto Sans KR·Noto Serif KR) 다중 웨이트 로드 — 현재 CSP로 차단되어 0건, CSP 허용 시 추가 전송 발생 | 웹폰트 로딩 지연(FCP/LCP) 및 렌더 블로킹 가능 | self-host + preload/subset(한글 폰트 서브셋) |

## 2. 실행한 스캔·측정 결과

| 도구/명령 | 결과 요약 | 비고 |
| :--- | :--- | :--- |
| `npm run build` | Pass — 13 pages, 3.16s | dist 정상 생성, sourcemap 없음(astro.config.mjs:11) |
| `npm audit` | Fail — 11 vulnerabilities (1 low, 4 moderate, 3 high, 3 critical), exit 1 | S4-02 |
| `curl.exe -sI https://dotway.yunyun.page/` | 200 OK; CSP·HSTS·X-Frame-Options DENY·X-Content-Type-Options nosniff·Referrer-Policy strict-origin-when-cross-origin·Permissions-Policy camera=(),microphone=(),geolocation=() 존재 | HSTS 값 불일치 S4-07 |
| `curl.exe -sI /_astro/<asset>` | `Cache-Control: public, max-age=31536000, immutable` + 보안 헤더 동일 적용 | 정적 자산 불변 캐시 정상 |
| dist/_astro 크기 측정 | client 210.5KB(65.5 gz) / chart 180.1KB(62.8 gz) / DotWayApp 60.3KB(20.1 gz) / CSS 21.5KB(5.4 gz) | S4-05 |
| 시크릿 노출 스캔(grep `api[_-]?key\|AKIA\|sk-[A-Za-z0-9]\|token\s*=\|secret\s*=`) | 하드코딩 시크릿 0건; 테스트용 `gemini-test-key`만 test/aiClients.test.ts:59; 환경변수 process.env만 사용(scripts/syncMacroAndBrief.ts:39, src/services/macroFeedService.ts:199, aiClients.ts:202) | Pass |
| 클라이언트 env 노출 grep (`PUBLIC_\|import.meta.env`) | 0 matches (src) | Pass |
| `check-dist` 단언 | CSP/헤더/소스맵 미포함/JSON-LD 404 배제/단일 브랜드마크 등 dist 단언 통과 | Pass |
| 생산 HTML 메타 파싱 | canonical 1, hreflang 3, og:title/description 1, JSON-LD 2(FAQPage·WebApplication), og:image 0, 정적 JS는 Cloudflare Insights 1건만(차단됨) | S4-04, S4-03 |

## 3. 확인 불가 항목 (Unverified)

- Core Web Vitals(LCP/INP/CLS) 실측 불가 — 브라우저 Lighthouse 미지원(browser.lighthouse unavailable), 필드 데이터(PSI/CrUX) 미조회.
- 운영 부하 테스트·다중 지역 응답시간 측정 미실시.
- SSL 인증서 체인/만료 실환경 상세 검증 미실시(Cloudflare 관리, HTTPS 200 정상 확인만).
- 의존성 취약점의 실제 exploitability(빌드 시간 공급망 시나리오) 미평가 — 런타임 정적 산출물에서 비노출 확인만.
- 페이지별 실렌더링 이미지 최적화(현재 img 1개 hub corner 28×28 SVG) — 추가 이미지 없음.
