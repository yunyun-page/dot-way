# 00. Final Review — 종합 검토물

대상: 현재 프로젝트(DotWay) vs 유사 서비스·오픈소스 선정 대상(T1~T8).
조사 원본: `01-as-is-baseline.md`, `02-discovery-and-selection.md`, `03a~03f` 하위 파일, `research/02a~02d`.
조사 원칙: 표면적 요약 금지 — 모든 평가는 구체적 메커니즘, 수치, 코드/모듈 경로, 1차 출처 URL로 근거한다. 미확인 항목은 `미확인 (UNVERIFIED)`으로 표기.

---

## 1. Executive Summary & 자동 결정 내역

### 1.1 현재 프로젝트의 객관적 위치

DotWay은 "FOMC SEP 중앙값(FEDTARMD) 2개(2027/2028) + 현재 연준금리 중앙값(1개)을 입력받아 신규 USD ETF 배분 6버킷(단기 T-Bills/SGOV, value equity, inflation hedge, growth equity, floating bond, 장기 채권)과 TLT/IEF/AGG 보유분의 권장 매각 횟수·전환 시나리오(keep/custom/full, 2Y 프로젝션·stress)를 즉시 산출하는 단일 페이지 정적 서비스(Astro SSG `output: static` + React island `client:load` + Chart.js 4 + zod, Cloudflare Pages, GitHub Actions 6h 동기화)다. 공식 스냅샷(2026-12-26) 기준 기본 배분 `[34,28,18,11,6,3]`(현금 34 / equities 39 / hedges·bonds 27), hikePressure 77 → verdict `replace_6040_high`(badge "Replace 60/40 — Rate-Hiking Cycle", tone caution). TLT 사양: YTM 5.35%, duration 16.5, convexity 340.0 (IEF 4.92%/7.2/60, AGG 5.05%/6.0/45).

### 1.2 가장 치명적인 격차 5가지

G1. **현금/APY 대안 병기 부재** — 사용자 피드백(F02/F03/F06: "TFDXX is essentially my BND replacement", VMFXX 4.4% envy)이 반복. Wealthfront Cash 3.80% base APY(≤4.70% boost, ≤$150k), Betterment base 3.75% + 0.70% boost(≤$1M). 현재 프로젝트는 단기 채권/현금 배분 행만 있고 현금 수익률 비교가 없음(`src/ui/components/AllocationTable.tsx`, `src/ui/components/HeroVerdict.tsx`).
G2. **forecast(점도표 중앙값) vs 시장 가격(fed funds futures, Treasury yield) 근거 부재** — "Dots are forecasts, not commitments" (r/investing, 02d F01), "the dot plot has trended overoptimistic for the last 3 years... the rates on 3Y Treasury Bonds... measure what bond traders consensus" (HN, 02d F15). 현재 프로젝트는 snapshot 값 표시만 하고 교차 검증 없음(`src/ui/components/HeroVerdict.tsx` macro strip).
G3. **ETF≠채권·매각 타이밍 설명 부재** — "before you buy a bond ETF recognize that it's not the same as buying a bond" (HN, 02d F14), TLT "doesn't hold these bonds to maturity" (Reddit, 02d F04). 현재 프로젝트는 YTM/duration/convexity/`lockedLossToday`만 표시.
G4. **Tax-loss harvesting/세금 맥락 부재** — "I would not buy such funds in a taxable account" (Bogleheads, 02d F07). 현재 프로젝트는 lockedLossToday(실현 손실)만.
G5. **포트폴리오 저장/추적·히스토리 백테스트 부재** — Ghostfolio stock-split 이탈(02d F18), "I haven't found one that handles account syncing seamless" (02d F19), Portfolio Visualizer Backtest 도구(직접 확인).

### 1.3 가장 강력한 벤치마크 톱3

T1 **Wealthfront(+Automated Bond Ladder)** — 현금/APY 대안(3.80% base / ≤4.70% boost), Bond Ladder 인터랙션(duration 입력→4.15%~4.61% yield 범위→비교표, 0.15% advisory fee, state tax exemption, 3mo~6yr duration), direct indexing/TLH. 02d에서 cash yield 유혹·로봇리서드 이탈 트리거로 검증.
T2 **Portfolio Visualizer** — tactical allocation models(moving average/momentum/valuation/vol targeting), Monte Carlo, efficient frontier, Black-Litterman, backtest, lazy portfolios(5.1M annual visits, 187,650 securities).
T3 **Ghostfolio** — Nx 모노레포 + NestJS/Prisma/Redis + Angular, PWA, multi account/ROAI, MCP; 단 9.9k stars·AGPL-3.0·외부 provider 취약 이슈.

### 1.4 자동 결정 내역

| # | 자동 결정 | 근거(1차 출처) |
|---|---|---|
| D1 | 선정 기준: V1 문제 정합도 > V2 패턴 전이가능성 > V4 실전 검증 > V3 활동 > V5 재사용성(스타 수는 5순위 아님) | 지침 "스타 수보다 설계 품질·핵심 구현 패턴 우선" |
| D2 | 벤치마크 대상 8개(T1 Wealthfront, T2 Portfolio Visualizer, T3 Ghostfolio, T4 FRED FEDTARMD, T5 palewire scraper, T6 Chart.js, T7 maybe, T8 Gekko) — 카테고리 1~4 발굴 결과 통합 | 전량 조사(02, research/02a~02d) |
| D3 | ECharts 대체 제외 | Chart.js 4.4.1 197,507B min/67,261B gzip vs ECharts 5.6.0 1,034,102B min(전체 deps 약 1.96MB)(Bundlephobia/jsDelivr, 02c A2-1) |
| D4 | maybe/gekko를 1:1 대조 대상에 포함하되 기능 대상에서 제외 | 부활 사례(02c B1-1/X2/X8) |
| D5 | "생략" 금지 원칙에 따라 모든 미확인 항목을 `미확인 (UNVERIFIED)` 표기 | 과업 규칙 5 |
| D6 | GitHub MCP/websearch 일시 장애 시 webfetch+GitHub 검색 API로 원천 검증 전환 | 환경 제약 기록 |

---

## 2. 종합 비교 매트릭스

행=비교 항목, 열=`현재 프로젝트`(고정) + T1~T8. 값은 "구체 수치/구현 경로/미확인" 형태.

| 항목 | 현재 프로젝트 | T1 Wealthfront(+Bond Ladder) | T2 Portfolio Visualizer | T3 Ghostfolio | T4 FRED FEDTARMD | T5 palewire/fed-dot-plot-scraper | T6 Chart.js | T7 maybe(아카이브) | T8 Gekko(아카이블) |
|---|---|---|---|---|---|---|---|---|---|
| 동일 질문(점도표→배분/매각) | O: FEDTARMD 2개 + hikePressure 6버킷 | X: 포트폴리오/전략 모델 | X: tactical allocation(MA/momentum/valuation/vol) | X: 개인 재무/ROAI | O: 2026~2029 연간 중앙값(4.1/4.6/4.1/3.6) | X: Fed 웹페이지 원천 추출 | - | X: 추적 중심 | X: 트레이딩 봇 |
| TLT/IEF/AGG 매각·전환 판정 | O: 권장 매각 단계(0/25/35/40/55/70) + keep/custom/full 3시나리오, 2Y/proj, stress | X: Bond Ladder(신규 매수, yield 4.15~4.61%) | X: - | X: - | - | - | - | - | - |
| 현금/APY 대안 | X: shortCash 행만 | O: cash 3.80% base APY(≤4.70% boost) | X: lazy portfolio의 현금 비중 | X: - | - | - | - | - | - |
| Tax-loss harvesting | X: lockedLossToday만 | O: direct indexing/TLH | X: - | X: - | - | - | - | - | - |
| 포트폴리오 저장/추적 | X: URL state만 | O: multi account, transactions, ROAI | X: - | O: multi account, ROAI, import/export | - | - | - | O: 계좌/활동/ETF 추적 | - |
| 히스토리 백테스트 | X: previousDotPlot 비교만 | X: backtest | O: Backtest Asset Class Allocation/Portfolio, Monte Carlo | X: - | - | - | - | - | - |
| 데이터 소스 | O: FRED 13 series(zod gate) | X: 자체 데이터 | X: 자체 데이터 | X: Yahoo/CoinGecko/dataSource | O: FEDTARMD 등 공식 시리즈 | O: Fed 웹페이지 스크레이프(일일) | - | - | - |
| 번들/성능 전략 | 단일 island, Chart.js 청크 분리(수치 미확인) | X: 번들 미확인 | X: 5.1M annual visits | X: Nx/Docker | - | - | O: 197,507B min/67,261B gzip, decimation(4×width), worker 가이드 | - | - |
| UI/디자인 | O: 단일 페이지 IA, draft 입력, a11y 테스트 자동화 | X: 메뉴형 IA, Bond Ladder tool | X: Tools 메뉴형 IA | X: PWA, Dark Mode, Zen Mode | - | - | - | - | - |
| 안정성/운영 | O: zod gate, fallback chain, AbortController, KV 옵션 | X: - | X: 5.1M annual visits 가용성 요구(내부 구조 미확인) | X: 외부 provider 장애 이슈(#5924/#3171/#4862), stock splits 4년 미구현(#1072) | O: 120 req/min 제한 | O: daily scrape+lockfile | O: 활발(67k stars) | X: archived(2025-07-27) | X: archived(2020-02-16) |
| 라이선스/가격 | 무료(내부), deps MIT계열 | 무료 옵션, Bond Ladder 0.15% advisory fee | 무료 SaaS | AGPL-3.0 | 공개데이터(Public Domain: Citation Requested) | MIT | MIT | AGPL-3.0(02b 확인) | MIT |
| 핵심 강점/약점 | 강: 순수 산식+테스트105개+URL 상태. 약: 격차 G1~G5 | 강: 현금 대안·Bond Ladder 인터랙션. 약: 별도 경쟁 아님 | 강: 전략 모델 체인. 약: 점도표 무관 | 강: 아키텍처 참고. 약: 외부 의존 취약 | 강: 공식 데이터 | 강: 파이프라인 사례 | 강: 번들 최적. 약: 대용량 미적용 | 강: 스타 54k(위치 낮음) | 강: 스타 10k(위치 낮음) |

---

## 3. 차용할 베스트 프랙티스 vs 절대 피해야 할 안티패턴

영역별 핵심 설계 원칙.

### 3.1 데이터 소스
- **채용**: FRED 공식 시리즈 사용 + zod schema gate + 부분 실패 시 sibling 보존 + idempotent write + asOfDate 보존(02, 02c A1-4). palewire 일일 스크레이프 패턴(02c A1-1/P11).
- **금지**: 외부 provider 장애가 화면 중단(재현: Ghostfolio #5924/#3171/#4862, 02d F22). 사용자 CSV/broker import 의존(재현: Firefly III #5456, 02d F23).

### 3.2 계산 엔진
- **채용**: core/quant 순수 함수 분리 + 783조합 그리드 테스트(TC-02) + largest-remainder 배분(합계 exact) + clamp floor로 경계 안전(TC-05/TC-06).
- **금지**: UI에서 산식 직접 호출 금지(check-arch, ui Math.* 금지) — 현재 프로젝트가 이미 준수, 유지.

### 3.3 UX/상태
- **채용**: draft 기반 숫자 입력(typing 중 값 유지, blur/Enter 확정), URL query state 직렬화, toast aria-live, 모바일 bottom sheet focus trap+inert, reduced-motion 대응, pre-paint 테마.
- **금지**: hydration 대기 동안 인터랙션 불가(client:load 단일 island), 모바일에서 dock summary 정보 숨김, 중간에 상태 소실(URL 직렬화 보강 필요).

### 3.4 성능
- **채용**: Chart.js 선택(67KB gzip), named import 명시 등록, CSS grid min-width:0로 canvas 넘침 방지, /_astro/* immutable 캐시.
- **금지**: ECharts 전체(1MB min, 1.96MB total), decimation 미적용 대용량 차트, worker 미전환 시 resize 수동 필요(Chart.js 공식, 02c P3/P4).

### 3.5 운영
- **채용**: [skip ci] 재배포 설계, idempotent commit bot, KV 기반 RPD 소진 persist.
- **금지**: push 활동으로 건강 판단(Superalgos release 2년 공백 사례, 02c B1-2).

---

## 4. 현재 코드베이스 적용 고도화 청사진 (To-Be Upgrade Plan)

각 항목: [벤치마크 출처 / 현재 프로젝트 문제점 및 실제 파일·모듈 경로 / 구체적 구현·리팩토링 방안 / 기대 효과 / 도입 리스크 및 기존 기능 영향(Breaking Change) 여부]

### Track A — 즉시 투입·고임팩트 (기존 구조 유지 상태에서 체감 품질·성능·UX 최우선)

| ID | 벤치마크 출처 | 현재 문제점 및 파일 | 구현 방안 | 기대 효과 | 리스크 |
|---|---|---|---|---|---|
| A1 | Wealthfront Cash 3.80% base APY(≤4.70% boost, ≤$150k)(직접 확인) | 신규 USD 배분에 현금/APY 대안(단기 T-Bills/SGOV lock-in yield) 비교가 없음. `src/ui/components/AllocationTable.tsx`(shortCash 행), `src/ui/components/HeroVerdict.tsx`(summary) | 배분 결과에 "현금 대안" 행 추가: snapshot treasuryYields.y2/y10/y20 및 SGOV/T-Bill 대응 수익률 안내 문구(또는 i18n 카피), summary에 현금 대안 delta 표시 | 사용자 churn 트리거(F02/F03/F06) 대응, G1 해소 | 낮음(표시 추가, 계산 변경 없음) |
| A2 | r/investing "Dots are forecasts, not commitments"(02d F01), HN dot plot overoptimistic(02d F15) | 점도표 중앙값만 표시, 시장 가격 대비 근거 없음. `src/ui/components/HeroVerdict.tsx`, `src/ui/components/MacroCharts.tsx` | verdict 본문/요약에 "중앙값은 전망치이며, 실제 lock-in 가능한 현재 금리(3Y Treasury 등)와 대조" 문구 추가(사전 4문 내 포함) | 신뢰(사용자 심리, 03f) | 낮음(카피/문구) |
| A3 | Reddit "TLT doesn't hold these bonds to maturity", HN "bond ETF ≠ bond"(02d F04/F14) | YTM/duration/convexity만 표시. `BondComparePanel.tsx`(kv: YTM, Duration, 2Y Projected Value, Locked-In Loss Today) | "ETF는 만기일에 가격이 되돌아오지 않는다(constant maturity)" 등 교육 문구를 bond 카드 kv에 추가(한 줄) | ETF≠채권 이탈 방지 | 낮음(카피) |
| A4 | 배분 산식 공개화 필요(현재 문제: 계산식 불명확) | `src/core/quant/allocationFormulas.ts`(calcHikePressure, calcAllocation 34-75행), `src/services/allocationService.ts`(largestRemainderAmounts 52-75행) | AllocationTable 행에 "산식 근거" 확장(계산식/파라미터 요약, UI 컴포넌트에 산식 표시은 check-arch 규칙상 services가 계산, ui 표시만) | 파워유저 신뢰 | 중간(표시 로직 추가) |
| A5 | URL 직렬화 보강 필요(manual dy/shock 복원 불가) | `src/services/urlStateService.ts`(serializeScenario 71-94행, parseScenario 96-133행, `bondSliderManual` 감지 129-130행) | mode=custom 시 dy/shock을 항상 emit하거나 `bondSliderManual` 쿼리 키 추가, parseScenario에서 복원 | URL 공유 완성 | 낮음(쿼리 키 추가, 기존 링크 호환) |
| A6 | 모바일에서 dock summary 정보 숨김(`theme.css` 262행 `display:none`) | `src/ui/components/FloatingRateDock.tsx`(dock-desktop summary, 265-272행), `theme.css` | summaryLine을 모바일 bottom bar에도 표시 | 모바일 인지 부하 감소(03b) | 낮음(CSS) |

### Track B — 핵심 기능·UX 고도화 및 차별화

| ID | 벤치마크 출처 | 현재 문제점 및 파일 | 구현 방안 | 기대 효과 | 리스크 |
|---|---|---|---|---|---|
| B1 | Bogleheads "I would not buy such funds in a taxable account"(02d F07), Wealthfront TLH | lockedLossToday만, tax 맥락 없음. `BondComparePanel.tsx` kv | tax 스코프 선택(과세/개인) + wash-sale 30일 경고 문구 추가, 세금 계좌 배정(IRA/과세) 옵션 | G4 해소, 파워유저 기능 | 중간(옵션 추가) |
| B2 | Ghostfolio/Maybe churn(02d F18/F19), Portfolio Visualizer Backtest | 단일 bondKey 선택, TLT/IEF/AGG 동시 비교 불가. `BondComparePanel.tsx`(seg-group 54-73행), `getRecommendedSellPct`(isLong 산식) | bond 다중 선택(checkbox/탭)으로 시나리오 행 확장, 3종 동시 2Y/stress 비교 | G5, multi-asset | 중간(행 추가) |
| B3 | Wealthfront Bond Ladder(직접 확인), F03 TFDXX/BND replacement(02d) | 현재는 보유 채권 매각만. `FloatingRateDock.tsx`, `src/core/quant/bondFormulas.ts` | "현금 대안 도구" 추가: DGS2/y2/y10/y20 기준 T-Bill ladder yield 범위(3mo~6yr), duration 입력→yield 범위 산출 인터랙션(Wealthfront 패턴) | G1 심화, 차별화 | 높음(신규 컴포넌트) |
| B4 | Ghostfolio(직접 확인), Maybe(아카이브) | URL query 외 포트폴리오 저장 없음. `DotWayApp.tsx`(hydrate 109-116행) | 최소 저장: localStorage 시나리오 저장/복원, 포트폴리오 요약(배분+매각 결론) 추가 | 포트폴리오 추적 | 중간(localStorage) |

### Track C — 구조적 리팩토링·성능 스케일링

| ID | 벤치마크 출처 | 현재 문제점 및 파일 | 구현 방안 | 기대 효과 | 리스크 |
|---|---|---|---|---|---|
| C1 | Astro islands 문서(02c A4-1) | 단일 DotWayApp island 전체(client:load), Chart.js 청크 분리만 존재. `src/ui/components/DotWayApp.tsx`(전체 마운트) | MacroCharts/AllocationTable/BondComparePanel 등 무거운 island을 client:visible/client:idle로 분리, DotWayApp은 정적 셸만 | 초기 JS 감소, TTI 개선 | 중간(island 분할, 빌드 산출 변경) |
| C2 | Chart.js decimation 문서(02c A2-2), performance tips(02c A2-3/P4) | 데이터 5~19 포인트라 미적용, 현재 대용량 대비 여지뿐 | decimation plugin 활성화 조건(dataset indexAxis x, line, parsing:false, threshold 4×width), 대용량 시나리오 추가 시 적용 | 대용량 차트 안정 | 낮음(조건 충족 시) |
| C3 | idempotent write, 스냅샷 이중 파일 문제 | `latest.json`/`latestBrief.json` 순차 write, atomicity 없음. `scripts/syncMacroAndBrief.ts` | 2파일 동시 갱신(단일 트랜잭션 대안: 빌드 시 함께 생성하거나 versioned 경로) | 데이터 불일치 제거 | 중간(커밋 구조 변경) |
| C4 | vitest node 단위만, E2E 부재(전 과목 공통) | 105개 단위, TC-01~TC-15, 브라우저 상호작용 미검증 | Playwright 기반 주요 플로우(슬라이더→배분 갱신, bond 시나리오, 모바일 sheet) 1차 도입 | 회귀 방지 | 높음(인프라) |

---

## 5. 검증된 1차 출처 목록

공식 문서 / GitHub / 코드 / 블로그:
- https://www.portfoliovisualizer.com/
- https://www.wealthfront.com/
- https://www.wealthfront.com/automated-bond-ladder
- https://www.betterment.com/
- https://apps.apple.com/us/app/betterment-invest-save-money/id393156562 (iOS 4.77★ aggregate)
- https://apps.apple.com/us/app/wealthfront-save-and-invest/id816020992 (iOS 4.78★ aggregate)
- https://fred.stlouisfed.org/series/FEDTARMD
- https://home.treasury.gov/ (Daily Treasury Rates)
- https://github.com/ghostfolio/ghostfolio (README, issues #5924/#3171/#4862/#1612/#3381, discussion #1072)
- https://github.com/maybe-finance/maybe (archived)
- https://github.com/askmike/gekko (archived)
- https://github.com/palewire/fed-dot-plot-scraper (README)
- https://github.com/sergiocorreia/fedplot
- https://github.com/estelleou/fomc_dot_plot
- https://www.chartjs.org/docs/latest/configuration/decimation.html
- https://www.chartjs.org/docs/latest/general/performance.html
- https://ai.google.dev/gemini-api/docs/rate-limits
- https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows
- https://developers.cloudflare.com/pages/configuration/build-caching/
- https://docs.astro.build/en/concepts/islands/
- https://web.dev/articles/font-best-practices
- https://fred.stlouisfed.org/docs/api/fred/errors.html
- reddit.com/r/investing "Fed Hikes 25 bps: Dot Plot Erases Rate Cuts Until 2028" (원문 https://www.reddit.com/r/investing/comments/1wi53mk/)
- reddit.com/r/Bogleheads "Why I'm considering moving away from a target date fund" (원문 https://www.reddit.com/r/Bogleheads/comments/1qwh81j/)
- news.ycombinator.com/item?id=40939869 ("Ask HN: Where do you keep your 401k investments?")
- news.ycombinator.com/item?id=41468082 (Ghostfolio stock splits echo)
- news.ycombinator.com/item?id=45923193 (non-custodial founder comment)
- www.fred.stlouisfed.org/docs/api/fred (에러 문서 인용: 120 req/min)
- Bundlephobia API (chart.js@4.4.1), jsDelivr data API (echarts@5.6.0)
- 현재 프로젝트 1차 출처: src/** 파일 경로, test/** 단언, docs/VERIFICATION.md TC-01~TC-15, package.json scripts, public/_headers, astro.config.mjs, .github/workflows/*, dotway.yunyun.page(실측 화면)
