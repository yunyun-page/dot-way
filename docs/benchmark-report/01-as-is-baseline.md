# 01. As-Is Baseline: 현재 프로젝트 정밀 진단

대상 프로젝트: **DotWay (닷웨이)** — 단일 페이지 서비스
배포: https://dotway.yunyun.page (EN `/`, KO `/ko/`)
기준 커밋: `dae498d` (AGENTS.md Base commit), 조사 시점 HEAD `6fdfac4`, 스냅샷 asOfDate `2026-12-26`
조사자: 시니어 프로덕트 아키텍트·UX 리서처·시스템 성능 엔지니어 (전수 코드베이스 스캔 완료)

---

## 1. 제품 정의 및 실제 기능 인벤토리

### 1.1 제품 정의 (README.md 5-14행, AGENTS.md §1)
"연준 점도표(FOMC Dot Plot) 기준으로 신규 USD 자금의 ETF 배분과, 이미 보유한 미국채(TLT·IEF·AGG)의 매각·전환 여부를 즉시 판정하는 단일 페이지 서비스."

핵심 가치명제: FOMC SEP(점도표) 2027/2028 중간값 2개 숫자 + 현재 연준금리 중간값 1개를 입력으로, (a) 신규 USD 자금의 6개 ETF 버킷 배분과 (b) 보유 미국채 매각 비율을 **즉시 판정**.

### 1.2 실제 동작하는 기능 (파일·모듈 경로 근거)

| # | 기능 | 구현 경로 | 동작 메커니즘 (구체) |
|---|---|---|---|
| F1 | 점도표 기반 신규 USD ETF 배분 판정 | `src/core/quant/allocationFormulas.ts` `calcAllocation(r2027, r2028, currentFedMid)` + `src/services/allocationService.ts` `buildAllocationViewModel` | QUANT_PARAMS.allocation 계수 27개 선형결합: `hikePressure=clamp(round(56+diff27*52+diff28*8),0,100)`, longBonds=clamp(round(35*(1-hikePressure/85)),0,42), diff27<=-0.25시 cutBondFloorBase 25+18*(-diff27) floor, shortCash=clamp(12+(pressure/100)*28.2,6,44), inflationHedge=clamp(11+max(0,diff27)*14,6,24), floatingBond=clamp(4+(pressure/100)*2.6,4,10), nonEqCap=100-18(minEquityFloor) 초과시 shortCash 차감, valueShare=clamp(0.58+diff27*0.28,0.42,0.78)로 eqTotal 분할. 반환 `{shortCash,valueEquity,inflationHedge,growthEquity,floatingBond,longBonds}` 합계 항상 100(단위 테스트 TC-02 783조합 grid 검증, `test/quant.test.ts` 42-60행) |
| F2 | 보유 미국채(TLT/IEF/AGG) 매각·전환 시뮬레이션 | `src/core/quant/splitSimulator.ts` `simulateSplit` | principal*(1-loss) 현재가치, keep/sell 분할, lockedLoss=principal*loss*sell, bondReturn2Y = 2*ytm - duration*Δy + 0.5*convexity*Δy² (floor -95%, `QUANT_PARAMS.bondReturnFloor`), dest별 sgov 2Y 복리 ((1+r1)(1+r2)-1, expenseDrag 0.1%p, minRate 0.2%) vs equity annualReturn=clamp(0.085-0.8*((r2027-baselineDot2027)/100),0.035,0.115) 복리, stress 시나리오 bondShock 1Y / equity baseStress -0.085+rateWeight, net2YPct=(value2Y/principal-1)*100, netStressPct 동일. 결과 12개 필드 `SplitResult` |
| F3 | 매각 권장 비율 판정 | `src/core/quant/splitSimulator.ts` `getRecommendedSellPct(bondKey, bondYieldDelta2YBp, lossPct)` | 계단 함수: dy>=+50bp → TLT 70/IEF·AGG 55; 0<=dy<50 → TLT 35/기타 40; dy<0 → TLT 0, IEF·AGG loss<=10%→40 else 25 (규칙 표 `QUANT_PARAMS.decisionRules highYieldRiseBp=50, shallowLossThresholdPct=10`) |
| F4 | 시나리오 3개 비교 뷰 | `src/services/bondDecisionService.ts` `buildBondComparison` | recommendedPct / customSellPct(사용자) / full(100%) 3개 시나리오 각각 simulateSplit 실행 → `BondComparePanel.tsx` bond-card 3열 렌더(keep/switch/projected/lockedLoss/stressDrawdown kv 라인) |
| F5 | 점도표 공식 vs 커스텀 금리 토글 | `src/pages/index.astro` → `FloatingRateDock.tsx` mode-toggle dotPlot/customSliders | dotplot 모드: official snapshot y2027/y2028 사용, bondSliderManual=false 강제 초기화(-35bp/+50bp). custom 모드: 슬라이더 r2027/r2028(step 0.025, 1.125~7.625 / 0.625~7.625) + bondYieldDelta2YBp(-250~250 step25) + bondShockBp(25~250 step25) 수동, `syncBondSlidersFromTop` custom 전환시 r2028-currentFedMid 등으로 자동 유도(clamp roundTo25) |
| F6 | 예산·보유손실·매각비율·전환처 입력 | `AllocationTable.tsx` budget presets(1k/10k/50k/100k)+text field, `BondComparePanel.tsx` loss presets(-5/-15/-25/-35%)+text, sell slider 0-100 step5, dest toggle stock/sgov | 숫자 필드는 draft 상태 유지(clear시 "0" 스냅 방지, 계산은 0 fallback) — `AllocationTable.tsx` 26-31행, `BondComparePanel.tsx` 41-46행 동일 패턴 |
| F7 | 배분 vs 60/40 비교 | `allocationService.ts` TRADITIONAL_6040 상수 {valueEq 30, growthEq 30, longBonds 40} vs weights delta, AllocationTable colVs6040 pos/neg/neu 클래스 | 차트 `compareChart` dotway vs traditional 6버킷 바 |
| F8 | 점도표 5개년(2026~2029+longerRun) 차트 + 이전 점도표(previousDotPlot) 겹침 + custom path | `MacroCharts.tsx` + `DotWayApp.tsx` 215-232행 dotChart 구성 | dec(현행)/sep(이전)/custom(사용자 r2027/r2028 치환, y2029/longerRun 유지) 3 series, Chart.js bar/line, WCAG 대비 검증 테스트 `test/macroCharts.test.ts` |
| F9 | 시장 브리프(AI) 헤로 영역 | `HeroVerdict.tsx` ticker 접기/펼침 + briefMeta(modelUsed rule_fallback vs AI badge) | `briefService.generateMarketBrief` Gemini fallback chain(`src/config/aiConfig.ts` hydrogen 20RPD → 3.8-flash 20RPD → 3.6-flash 20RPD → 3.5-flash-lite 500RPD) 실패시 rule_fallback 템플릿(`src/i18n/locales/*.json briefFallback`) |
| F10 | FRED 6h 자동 동기화 | `scripts/syncMacroAndBrief.ts` + `.github/workflows/sync-6h-data.yml` cron `17 */6 * * *` | FRED_SERIES 13종(DFEDTARU/DFEDTARL/FEDTARMDLR/FEDTARMD/PCECTPIMD/JCXFEMD/GDPC1MD/DGS2/DGS10/DGS20/SP500/VIXCLS) observations fetch, `buildSnapshotFromValues` 부분 갱신(실패 시리즈 fallback 보존, hasFresh=false시 sourceStatus fallback_cached + asOfDate 보존), zod schema gate(`macroFeedService.macroSnapshotSchema`), idempotent write(`snapshotsContentEqual`), KV exhausted-model persist(옵션 CF_KV_NAMESPACE_ID) |
| F11 | URL 공유 상태 | `src/services/urlStateService.ts` serialize/parse + `DotWayApp.tsx` 118-123 replaceState | mode/r27/r28/dy/shock/budget/bond/loss/sell/dest 쿼리, fallback 동일값 생략, custom 모드만 r27/r28 emit(재로드시 custom 복귀 방지), bondSliderManual 감지(dy/shock 존재시), clamp 복원(Math.round) |
| F12 | 클립보드 공유·플랜 복사·토스트 | `DotWayApp.tsx` handleShare/handleCopyPlan/showToast, `exportService.buildCopyReport` | clipboard.writeText 실패시 textarea execCommand fallback, toast 2200ms rAF 중복 재생 방지, `toast-region role=status aria-live=polite` |
| F13 | EN/KO 이중언어 | `src/i18n/locales/{en,ko}.json` key 집합 동일 강제(`scripts/check-i18n.mjs`, `test/i18n.test.ts` TC-13), `LocaleSwitcher.tsx` | en 기본 `/`, ko `/ko/` 미러 페이지 전부(`src/pages/ko/**`) |
| F14 | 테마 dark/light | `src/ui/tokens/theme.css` CSS vars, `DotWayApp.tsx` 125-145행 data-theme pre-paint 싱크 + localStorage dotway-theme + meta theme-color | pre-paint script(BaseLayout) 첫 페인트 전 적용, React state와 storage 동기, private mode localStorage 실패 catch |
| F15 | 정적 콘텐츠: 약관/개인정보/404/sitemap/SEO FAQ | `src/pages/{terms,privacy,404}.astro`, `src/pages/sitemap.xml.ts`, `SeoFaqSection.tsx` FAQ JSON-LD 4문 | sitemap route×locale 전부 + cache header |
| F16 | CSP/엣지 보안 헤더 | `public/_headers` + `scripts/csp-headers.mjs` 빌드시 sha256 해시 주입, `test/cspHeaders.test.ts` | script-src 'self' + static.cloudflareinsights.com + 인라인 해시, unsafe-inline 금지, img-src yunyun.page 허브 origin 필수 |

### 1.3 미완성·임시 처리 영역 (코드 근거)

1. **dest 전환처 equity 산식의 baselineDot2027 고정 문제** — `calcEquityReturns(r2027, baselineDot2027)`는 snapshot dotPlot.y2027을 baseline으로 쓰지만 사용자가 custom r2027을 움직여도 sensitivity 분모는 공식 2027 중간값 고정(`bondDecisionService.buildBondComparison` baselineDot2027: props.snapshot.dotPlot.y2027). "사용자 시나리오에서 equity 민감도 기준이 공식 점도표"라는 설계 의도는 주석(`/** Live snapshot dotPlot.y2027 (baseline for equity rate sensitivity). */`)으로만 존재, UI 설명 없음.
2. **bondSliderManual 플래그의 복원 불일치** — `parseScenario`에서 `params.has('dy')||params.has('shock')`로 manual=true 복원하나, dotplot 모드에서 dy/shock이 기본값(-35/+50)과 같으면 serialize 생략(`set()` fallback 비교)되어 링크만으로는 manual 복원 불가. 모드 전환시 `SET_MODE dotplot`이 manual=false 초기화하므로 "공식→커스텀→공식" 재진입시 사용자 수동 dy/shock 소실(URL에는 남음) — 상태 머신과 URL의 이중소스 불일치 잠재.
3. **full(100%) 시나리오 라벨** — `BondComparePanel.tsx` 160행 `row.sellPct===0&&recommended` holdZero 처리만 있고 full sale(100%) sellPct=100 표시는 그대로 둠(권장 0%시 recommended 카드 sell-pct 숨김). full 카드의 lockedLossToday=principal*loss*1.0 전체 손실 실현 표시 vs keep 0 구조상 의미 명확성 부족.
4. **IEF/AGG loss 임계 shallowLossThresholdPct=10 경계** — `getRecommendedSellPct` dy<0 & !isLong 분기 lossPct<=10 → 40 else 25. 슬라이더 loss step=1(0~80)이라 10% 경계에서 권장 비율 40→25 급변, UI에 경계 설명 없음.
5. **스냅샷 previousDotPlot 회전 버그 가능성** — `rotatePreviousDotPlot` moved 조건 JSON.stringify 비교, fallback.previousDotPlot ?? {...fallback.dotPlot} — seed 이후 첫 이동시 prev=이전 dotPlot 전체 OK이나, dotPlot이 다시 원래값으로 돌아오면 moved=false & fallback.previousDotPlot 존재시 이전-이전 스냅샷 유지(스톨) — 의도인지 불명(`test/dataIntegrity.test.ts` 73-86행은 moved/unchanged만 검증).
6. **`sync-6h-data.yml` bot push `[skip ci]` 재배포** — AGENTS.md §스냅샷: bot push는 deploy.yml 트리거 안 함, sync 워크플로 내부 재배포 필요(workflows.test.ts TC-12 30-46행 단언). Secret 누락시 deploy preflight 에러(의도).
7. **KO 브리프 truncate 160자/40자 headline hard limit** — `BRIEF_LIMITS koFieldMax 160, koHeadlineMax 40` AI 출력 검증후 `…` truncate, EN 220/70. 한글 40자 headline은 사실상 짧은 문장 강제.
8. **`bond/[ticker]` 페이지 initialBond prop** — `src/pages/bond/[ticker].astro` 존재(AGENTS.md §3)하나 DotWayApp props initialBond만 있고 ticker별 SEO/메타 차별화 없음(미확인: 페이지 파일 미상세 열람).

### 1.4 빠져 있는 핵심 사용자 흐름 (As-Is Gap, Phase 3 대조용)

- 회원/저장/히스토리 없음(단일 페이지 계산기, URL 공유가 유일한 persistence) — 비교 대상 대비 "내 포트폴리오 저장·추적" 흐름 부재
- 알림(점도표 발표시 푸시/메일) 부재 — FOMC 1년 8회 발표 캘린더 연동 없음
- 복수 자산 동시 비교(TLT/IEF/AGG 3종 한 화면) 부재 — BondComparePanel은 단일 bondKey 선택(seg-group), 3종 동시 시나리오 불가
- tax-loss harvesting 실현 손익·과세 고려 부재(lockedLossToday 표시만)
- 포트폴리오 전체 자산(현금+채권+주식) 통합 뷰 부재 — alloc(신규자금)과 bond(보유채권)이 별도 섹션, 합산 시나리오 없음
- 히스토리컬 백테스트(과거 점도표 회차 재현) 부재 — previousDotPlot은 차트 비교용, "지난 FOMC 재현 플레이백" 없음
- 다크모드 외 폰트/컴팩트 접근성 프리셋 부재
- 오프라인 PWA 부재(`public/_headers` 캐싱만, service worker 없음 — 미확인 dist scan)

---

## 2. 아키텍처 및 기술 스택

### 2.1 스택
- Astro 5 SSG `output: static` (`astro.config.mjs`, package.json astro ^5.13.0), React islands `client:load` (`@astrojs/react ^4.3.0`, react 19.1.0)
- TypeScript strict (`tsconfig.json`), zod ^3.25.76 스키마 게이트, Chart.js ^4.4.9 (`chartRegistration.test.ts` 명시 등록 only, chart.js/auto 금지)
- Cloudflare Pages 프로젝트 `dot-way`, 도메인 `dotway.yunyun.page` DNS CNAME Proxied, zone SSL Full(Strict)
- GitHub Actions CI/CD: ci.yml(PR) / deploy.yml(main push, 게이트 check:i18n→check:arch→typecheck→test→build→check:dist→Secret preflight→wrangler pages deploy dist --project-name=dot-way) / sync-6h-data.yml(cron 17 */6 * * *, lockfile-pinned wrangler 4.176.2)
- 테스트: vitest ^3.2.0, 환경 node, 16개 파일 `test/**/*.test.ts` (TC-01~TC-15 docs/VERIFICATION.md)

### 2.2 계층 구조 (scripts/check-arch.mjs 강제 4계층)
```
src/config (상수/계수/스냅샷/AI폴백체인) → src/core/quant (순수 산식, UI/i18n/API 의존 금지)
src/services (판정 ViewModel·URL 상태·FRED/AI 오케스트레이션; react/chart.js/astro/UI import 금지)
src/ui (토큰·스토어·컴포넌트; core/quant import·Math.*·calcAllocation|simulateSplit|calcBondReturn 직접 호출·한글 copy 금지)
src/i18n EN/KO 사전 · src/pages + ko/ 미러 · src/layouts · src/components
```
- 상태 관리: React useState + reducer 패턴 수동 구현 `src/ui/store/useDotWayStore.ts` transitionState(action) 순수 함수, AppState extends ScenarioState(14-23행). 전역 store 라이브러리 없음(Zustand/Redux/Jotai 미사용).
- 데이터 모델: `MacroSnapshot`(fedFunds lower/upper/mid, dotPlot 5년, previousDotPlot?, treasuryYields y2/y10/y20, marketIndices sp500/vix, macro pce/corePce/gdp 2026/2027, sourceStatus) zod schema gate; `MarketBrief` briefId/updatedAt/locales{en,ko}/modelUsed.
- API/통신 계층: 브라우저 측 API 없음(전량 정적). 빌드 시점 `src/pages/index.astro`가 `src/config/macroSnapshots/latest.json` import → SSR HTML에 직렬. FRED fetch는 GitHub Actions cron에서만(Node tsx script, 8s timeout/series, AbortController). Cloudflare KV는 exhausted-model persist용 REST(PUT/GET best-effort, `scripts/syncMacroAndBrief.ts` 36-80행).
- 의존성: deps 5종(astro, @astrojs/react, chart.js, react, react-dom, zod) — 매우 경량. devDeps tsx/typescript/vitest/wrangler/yaml.
- 모듈 결합도: core/quant ← services ← ui 방향 단방향. ui→services import 허용(services는 quant만), ui→core/quant 직접 import 금지(검증 스크립트). i18n dict는 ui 전용.

### 2.3 구조적 한계 (As-Is)
1. **SSG 정적 + client:load island 단일 거대 island**: DotWayApp 하나가 헤더/독/히어로/테이블/본드패널/차트/FAQ 전부 포함 → hydration 후 모든 인터랙션 이 island의 setState 재진입. 컴포넌트 분리는 되어 있으나 상태는 단일 useState<AppState> 트리 전체 리렌더(useMemo로 VM 보완). `dist/_astro/DotWayApp.Skg8vTao.js` 단일 번들(Phase 4 성능 축 근거).
2. **계층 검증은 import 방향만, 데이터 흐름은 수동**: check-arch.mjs가 금지 import 패턴 문자열 검사(AGENTS §6) — 런타임 데이터 결합(예: ui에서 services VM 재조립)은 막지 못함.
3. **스냅샷 이중 소스**: latest.json(매크로) + latestBrief.json(브리프) 분리 커밋, sync 스크립트가 두 파일 각각 idempotent write — atomicity 없음(크론 도중 실패시 둘 중 하나만 갱신 가능, archive 테스트 102행 "2026-12.json seed 제거, latest.json 유일 소스" 단언 존재).
- **SSR VM 이중 계산 (verified)**: `src/layouts/BaseLayout.astro` 30-35행이 빌드 시점 `buildAllocationViewModel(snapshot.dotPlot.y2027, y2028, 10000, fedFunds.mid).summary`를 JSON-LD FAQ·meta용으로 재실행 — island 내 `officialSummary`(DotWayApp 248-256행)와 동일 계산 중복. 두 계산 계수 동기화는 테스트로만 보장.
- **폰트/프리페인트 (verified)**: BaseLayout 65-67행 Google Fonts Inter 400-800 + Newsreader 600/700 + Noto Sans KR 400-800 + Noto Serif KR 600/700 CSS2 4패밀리 단일 요청(preconnect 2개), is:inline pre-paint theme script(53-64행) CSP sha256 해시 대상, JSON-LD FAQ 4문 + WebApp ld+json SSR 삽입(83-84행).
4. **KV exhausted-model persist가 옵션(namespaceId 없으면 no-op)**: RPD 소진 상태가 커밋된 JSON에 없어 재배포 후 재시도 재발 가능성(미확인: 배포 후 KV 미연동시 동작).
5. **i18n 사전이 UI copy + 브리프 fallback + SEO FAQ 공유**: ko.json 40자 headline 제약 등 locale별 다른 max length가 schema에 있으나 dict key parity만 검증.

---

## 3. UX/UI 현황

### 3.1 정보 구조(IA)
단일 페이지: topbar(브랜드·로케일·테마) → action bar(freshness chip·share·copy plan) → floating dock(mode toggle·summary line·Details) → hero(verdict badge/headline/body + summary bar 3분할 + ledger 3 stat) → macro strip 6셀(FFR·dot2027·yields·PCE/GDP·S&P·VIX) → allocation card(table+budget) → bond compare card(3 scenario cards) → chart grid 2col(dot plot / 60-40 compare) → closing FAQ grid(SEO FAQ + flips card) → footer. 전체 1120px 중앙 단일 컬럼, `.dw-wrap max-width:1120px`(theme.css 54행).
- 스크롤 앵커: header 64px + dock 64px scroll-padding-top 보정(39-40행), card scroll-margin-top(98행) — 해시/섹션 이동시 헤더 가림 방지 구현됨.

### 3.2 주요 플로우
1. 진입 → 공식 점도표(2027 4.6% / 2028 4.1%) 기준 verdict 즉시 렌더(SSR HTML에 결과 포함? — React island client:load라 초기 verdict는 hydration 후; 정적 SSR에는 없음. 미확인 dist/index.html)
2. budget preset/입력 → alloc table amounts largestRemainder rounding(합계 budget exact 보장, allocationService 52-75행 주석)
3. bond 선택 TLT/IEF/AGG seg → loss preset → sell slider → dest stock/sgov toggle → recommended apply 버튼(disabled when already applied)
4. dock Details → custom sliders bottom sheet(모바일 portal+focus trap+inert isolation) / desktop inline panel
5. share → URL 복사 toast / copy plan → clipboard report 텍스트

### 3.3 상태 피드백
- 로딩: SSR 정적 + client:load hydration — 데이터 fetch는 빌드시 완료, 런타임 네트워크 없음 → 로딩 스켈레톤 불필요 구조(단: hydration 전까지 버튼 dead? client:load는 hydration 전 인터랙션 없음 — 미확인 실측)
- 에러: FRED fetch 실패시 fallback_cached badge(`freshnessLabel` live/cached 320-322행), schema fail loudly(주석), clipboard 실패 toast copyFailed, KV best-effort console.log non-fatal
- 빈 상태: budget=0 허용(max 10,000,000 min 0) — amounts 0 행 표시; loss=0 principal 손실 없음; sellPct 0 keep-all holdZero 라벨
- 낙관적 업데이트: slider onChange 즉시 VM 재계산(useMemo deps), table changed cell dw-highlight 250ms 애니메이션(theme.css 166-167행, prefers-reduced-motion none 335-338행), verdict tone badge favorable/caution 전환
- 토스트 중복 재생 rAF 취소 로직(79-100행) — 빠른 연속 클릭시 재생 보호

### 3.4 디자인 일관성 및 마찰 지점
- 토큰: CSS vars 40+ (--bg/--card/--track/--tint-blue/--brand/--gain/--loss/--radius 18px/--control-h 40px), Toss/Stripe/Linear inspired 주석(1행), Newsreader display font + Inter body, KO Pretendard word-break keep-all 전역(43-44행)
- WCAG 대비 테스트 자동화(themeTokens.test.ts ≥3.0:1 border/slider-track, forced-colors 339-348행, focus-visible 2px brand 49행)
- 마찰 지점 (코드 근거):
  1. dock summaryLine 모바일 display:none(262행) — 모바일서 현재 금리 상태 표시 없음
  2. hero-grid 모바일 1fr 전환시 ledger border-top 재배치(264행) OK, ticker-line strong flex-basis 100% order 3(280-281행) 강제 개행
  3. bond card 모바일 stack(272행) 3카드 세로 — 비교 깊이 감소
  4. alloc table 모바일 tickers column 숨김(301행) cat-tickers sub-line 대체 — 정보 손실 없으나 열 너비 재분배
  5. verdict tone 'neutral' 타입 선언(HeroVerdict props tone 'favorable'|'caution'|'neutral') vs DotWayApp 전달 always favorable|caution(175행 verdictTone ternary) — dead branch
  6. brandTagline 1024px 이하 hidden(253행) 공간 확보
  7. locale-switch height 40px 고정 seg 높이 34px(96-97행) 정렬 미세 어긋남 가능성(미확인)
  8. FAQ JSON-LD 4문 고정(i18n.test 45행) — 동적 FAQ 확장시 스키마 갱신 필요

---

## 4. 성능·안정성 병목 후보 (코드 근거)

### 4.1 렌더링/번들
- **B1 단일 island 번들**: DotWayApp 단일 client:load → `dist/_astro/DotWayApp.Skg8vTao.js`(소스 18,943바이트) + chart.CmkDpyHg.js 별도. React 19 + Chart.js 4.4.9 전체 번들 hydration. `astro.config.mjs` 5-14행: integrations react() + cspHeaders 전부, `vite.build.sourcemap:false` 외 분할/최적화 옵션 없음 → Astro 기본 chunking만(code splitting 없음, verified). 초기 로드 JS = island 전체.
- **B2 Chart.js 번들 상시 포함**: MacroCharts는 하단에 위치하나 client:load island 내부 import → TTI 전 chart.js 파싱 강제. 차트 지연 로드(IntersectionObserver) 없음.
- **B3 모든 slider onChange setState → AppState 전체 재생성**: transitionState 매 action 새 객체 + withSyncedBondSliders 재계산 → 4개 VM(allocVM/bondVM/dotChart/compareChart) useMemo deps 재평가. 슬라이더 드래그 고빈도(step 0.025 금리 슬라이더) 리렌더 부하 — React 19 automatic batching으로 setState 한번에 처리되나 useMemo 체인 매 드래그프레임 재실행(추정, 미확인 실측).
- **B4 prevWeights 이중 상태**: `useState(allocationVM.weights)` + effect setPrevWeights(169-172행) — alloc weights 변경시에만 highlight 의도 but effect가 매 weights 변경 후 항상 실행, 초기 마운트시 prev=current라 changed=false OK. 메모이제이션 누락시 불필요 리렌더(추정).

### 4.2 쿼리/네트워크
- **B5 6h cron FRED 13 series×순차 Promise.all**: fetchMacroSnapshot entries.map 병렬(all) — FRED API rate limit(초당 제한) 미고려: 13 series 동시 요청 burst. timeout 8s/series abort. 실패시 catch values[key]=null 부분 fallback 보존(295-299행) — 안정성은 확보, rate limit 429시 전량 fallback_cached 가능성(미확인 FRED 제한치).
- **B6 sync 비원자 커밋**: latest.json write 후 latestBrief.json write 순차 — 중간 실패시 불일치(브리프 갱신 안 됨) 재시도 로직 없음(scripts/syncMacroAndBrief.ts 미상세).

### 4.3 메모리/동시성
- **B7 toast timer refs cleanup**(102-107행) 존재, ResizeObserver disconnect(170-176행) 존재 — 메모리 릭 방지 부분 OK. chart.js canvas 재생성시 destroy? MacroCharts 미열람(추정).
- **B8 mobile dock height sync observer 무한 루프 방지** height>0 조건(156-161행) OK.
- **B9 focus trap offsetParent 필터 visible only**(238-240행) OK.

### 4.4 에러 복구 및 테스트 공백
- 에러 복구: schema parse throw(빌드 시점 gate), sync catch→fallback, clipboard fallback, KV best-effort — 대체로 강건.
- 테스트 공백: E2E 없음(vitest node 환경만, workflows.test는 YAML 파싱 mock), 시각 회귀 없음, a11y jest-axe 없음(semantics test 존재 test/a11ySemantics.test.ts 미열람), 성능 벤치마크 테스트 없음, 부하/동시성 테스트 없음. CI 게이트에 check:dist SSR 단언(빌드 후) 포함.
- **보안**: CSP 해시 자동화 강건(CRLF 체크아웃 대응 80행), Secret preflight, persist-credentials false, Dependabot( .github/dependabot.yml), actions SHA pin(workflows.test 103-107행) — 양호. 인증 불필요(공개 계산기) → 인가/레이트리밋 N/A(Cloudflare 엣지 기본). 데이터 격리: 쿠키/로컬스토리지 테마뿐, PII 없음.

### 4.5 운영성
- 관측성: 워크플로 로그 의존, FRED 실패 console.log only, onStepError 콜백 존재(테스트용 inject) but 프로덕션 로깅 적재 없음(미확인 wrangler tail 사용 여부)
- 장애 복구: fallback_cached badge로 사용자 투명, asOfDate 보존(데이터Integrity 테스트 48-54행 relabel 방지) — 강건 설계 확인됨.

---

## 5. As-Is 결론 (Baseline 확정)
- 강점: 순수 산식 엔진 분리(테스트 783조합 grid), zod 게이트+fallback 체인 내결함성, URL 상태 직렬화 정밀, WCAG 자동화 테스트, CSP 해시 파이프라인, 라인엔딩/CI 게이트 운영 성숙도 높음.
- 약점(Phase 3 대조 축): 단일 island 번들/무 Code Splitting, Chart.js 상시 로드, 고빈도 슬라이더 리렌더 구조, 모바일 dock 정보 손실, AI 브리프 의존 체인 RPD 한계(무료 tier), KR headline 40자 제약, 포트폴리오 저장/알림/백테스트 흐름 부재, E2E/시각 테스트 부재.
- 기준점 수치: 공식 스냅샷(2026-12-26) dotPlot y2027=4.6/y2028=4.1 fedMid=4.125 → TC-01 기본 alloc [34,28,18,11,6,3] (docs/VERIFICATION.md 9행, deployed site 확인), summary cash 34 / equities 39 / hedgesBonds 27. 별도 calibration 단언 calcAllocation(4.625,4.125,mid 3.875)=== [38,27,22,7,6,0] (`test/quant.test.ts` 26-31행). hikePressure=clamp(round(56+(4.6-4.125)*52+(4.1-4.6)*8),0,100)=clamp(round(56+24.7-4),0,100)=77 → verdictKey replace_6040_high(hikePressure>=70), tone caution, badge "Replace 60/40 — Rate-Hiking Cycle". 이 수치가 모든 외부 대조의 기준점.
