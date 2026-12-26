# 02. Discovery & Selection — 유사 서비스·오픈소스 전수 발굴 및 자율 선정

대상: 현재 프로젝트(DotWay, 단일 페이지 Astro SSG + React island + Chart.js, FOMC 점도표 중앙값(FEDTARMD) 기반 ETF 배분 판정 + TLT/IEF/AGG 매각·전환 시뮬레이션)와 동일 문제를 해결하는 상류/유사 제품·저장소 전수 조사.
조사 방식: 웹 검색 도구(websearch)는 쿼터 초과로 429를 반환해 사용 불가 → GitHub 검색 API, GitHub 웹 UI/웹페이지(webfetch), 공식 사이트 직접 fetch로 전량 전수 수행. 미확인 항목은 `미확인 (UNVERIFIED)` 표기.

---

## 0. 선정 기준 (자율 결정 내역의 전제)

우선순위 5축(모든 후보 공통 평가 기준, 근거: 선정 지침에 "스타 수보다 설계 품질·핵심 구현 패턴 우선" 명시):

- **V1 문제 정합도**: 동일 질문을 던지는가 — "점도표(Fed 경로) 기준 신규 USD ETF 배분은?" / "실질매도(TLT/IEF/AGG) 후보는 무엇인가?" / "현금·채권 대안은 무엇인가?"
- **V2 패턴 전이가능성**: 조사한 구조/로직/디자인이 현재 코드베이스(`src/core/quant` 순수 산식, 4계층 검증, EN/KO 미러, URL 상태 직렬화)로 옮길 수 있는가.
- **V3 유지보수 활성도**: 최신 커밋/release 시점, archived 여부, open issue 부담.
- **V4 실전 검증**: GitHub Issue/공개 discussion 등 실사용자 반응 근거의 양수성.
- **V5 재사용성**: 라이선스 호환성, 수익 모델, 의존 API 안정성.

자율 결정 요약(상세 근거는 `00-FINAL-REVIEW.md` "자동 결정 내역" 참조): 스타 수는 V3~V5를 대체하지 않고 **V2(구현 패턴) > V4(실사용 피드백) > V3(활동) > V5(재사용성)** 순으로 평가한다.

---

## 1. 카테고리 1 — 직접 경쟁 상용 서비스

### 1.1 발굴 결과 (전수 목록 + 검증 상태)

| # | 서비스 | URL | 검증된 핵심 메커니즘/수치 | 상태 |
|---|---|---|---|---|
| C1 | Portfolio Visualizer | https://www.portfoliovisualizer.com/ | SRL Global 소유, "5.1 Million annual visits", "187,650 securities", 도구: Backtest Asset Class Allocation, Portfolio Optimization, Monte Carlo Simulation, Efficient Frontier, Black-Litterman Model, Tactical Allocation Models (moving average / momentum / valuation / volatility targeting). Legacy 도메인 병행 | 웹페이지 fetch 확인 |
| C2 | Wealthfront | https://www.wealthfront.com/ | "Earn up to 4.70% APY", cash base 3.80% APY(12/11/2026), "Zero account fees", "1.5M+ funded clients", "$100B+ total platform assets", 신규 제품 "Automated Bond Ladder", "Long/Short Direct Indexing"(TLH), "Built and managed for you" 포트폴리오(Composite risk score 9, annualized 9.16% since inception) | 웹페이지 fetch 확인 |
| C3 | Wealthfront Bond Ladder | https://www.wealthfront.com/automated-bond-ladder | 12개월 ladder 현재 균일 yield 4.15%~4.61% (0.15% advisory fee 후); interactive tax-equivalent 분석(tool: ladder duration 3개월~6년, state, annual income, filing status); 비교표: Bond Ladder vs Savings(0.39% APY, FDIC) vs CD vs corporate bonds(위험/보험 SIPC $500K/FDIC $250K/세금/조기출금 시 yield 감소) | 웹페이지 fetch 확인 |
| C4 | Betterment | https://www.betterment.com/ | base APY 3.75% + 0.70% boost(≤$1M), Custom portfolios(자산 선택 후 자동 재투자·배당 재투자·세금 관리), fiduciary + SIPC $500K, "1M+ clients / $70B+", iOS 평점 4.77★(67,628 ratings) | webfetch 확인 (02a) |
| C5 | Schwab Intelligent Portfolios | https://www.schwab.com/intelligent-portfolios | 미확인 (fetch 실패) | webfetch 차단 |
| C6 | Fidelity (bond ladder/채권) | https://www.fidelity.com/ | 미확인 (fetch 실패) | webfetch 차단 |
| C7 | Treasury | https://home.treasury.gov/ | Homepage 정적 관측치 확인: 1Y 3.77%, 2Y 3.88%, 30Y 4.98% 등 Daily Treasury Rates. 파생 yield curve는 JS 전용(동적 표 미확인) | webfetch 확인 (02a) |
| C8 | CME FedWatch Tool | https://www.cmegroup.com/markets/interest-rates/cme-fedwatch-tool.html | 미확인 (timeout) | webfetch timeout |
| C9 | FRED FEDTARMD series | https://fred.stlouisfed.org/series/FEDTARMD | 시리즈: 2026 4.1 / 2027 4.6 / 2028 4.1 / 2029 3.6 (Percent, annual median, "Source: U.S. Federal Open Market Committee", license tag "Public Domain: Citation Requested") | webfetch 확인 |
| C10 | FRED API | https://fred.stlouisfed.org/docs/api/ | 공식 API: "Up to 120 requests per minute are allowed before being served a 429" (02c 인용), 일부 series는 `.` skip 규칙 | webfetch 차단(403) → 02c 문서 인용 |
| C11 | investing.com Fed Rate Monitor | https://www.investing.com/central-banks/fed-rate-monitor | CME 30-Day Fed Fund futures 기반 금리 인상/인하 확률 표시, FOMC 일정별 15/30/60분 전 알림 | webfetch 확인 (02a) |
| C12 | 국내 금융 포털 (네이버·미래에셋 등) | - | 미확인 (웹 검색 도구 429로 미조회) | 전량 미확인 |

### 1.2 경쟁 충족도 판단

- C2/C3(C3은 Wealthfront 내장): "신규 USD 배분" 축에서는 포트폴리오/전략 모델 제공(Black-Litterman, efficient frontier, tactical allocation model)에 그침. 다만 dot-plot median 기반 자동 판정 근거는 미확인.
- C1(Portfolio Visualizer): tactical allocation 모델(추세추종/모멘텀/밸류/변동성 타깃)은 유사한 "가중치 자동 갱신" 패턴 제공. 다만 입력 트리거가 가격 지표 기반이지 점도표가 아님.
- C8(CME FedWatch): 점도표/fed path 추정 제공(미확인), 배분 판정은 미확인.
- C9(FRED FEDTARMD): DotWay의 데이터 소스 역할 — 동일 시리즈를 직접 사용(위값 일치: 4.1/4.6/4.1/3.6 vs snapshot 4.1/4.6/4.1/3.6/3.4).

---

## 2. 카테고리 2 — 최상위 오픈소스 저장소

### 2.1 발굴 결과 (GitHub 검색 + 웹페이지/webfetch 검증, 수치는 GitHub 검색 API/web페이지 표시값)

| # | 저장소 | 스타/팬 | 최신 push | 라이선스 | 아키텍처(README/web 확인) | 비고 |
|---|---|---|---|---|---|---|
| O1 | ghostfolio/ghostfolio | 9.9k, fork 1.5k, commits 6,226 | 활동(2026-12 기준) | AGPL-3.0 | Nx workspace + Angular(client) + NestJS(backend) + Prisma + PostgreSQL + Redis(cache) + TypeScript; PWA, Zen Mode, MCP server(실험), Docker self-host, Dark Mode | 직접 경쟁처(OSS 개인 재무 대시보드). Issue 상황(아래 2.5) |
| O2 | maybe-finance/maybe | 54,136 | last push 2025-07-24, archived=true( banner: "archived by the owner on Jul 27, 2025") | AGPL-3.0 | Electron/React/Redux 기반 개인 재무 앱 | 스타 대비 사실상 부활 실패 사례 |
| O3 | askmike/gekko | 10,180 | last push 2020-02-16, archived=true | MIT | Python 바이낸스 트레이딩 봇 | 1차 마이나틱 봇 실패 사례 |
| O4 | freqtrade/freqtrade | 58,375 | 활동(2026-12 기준) | GPL-3.0 | Python CCXT 바이낸스 트레이딩 봇 | 활성 OSS(다른 도메인) |
| O5 | Superalgos/Superalgos | 5,874 | last push 2026-12-24 | Apache-2.0 | 시각화/자동화 플랫폼 | latest release 2024-11-02(2년 공백), plugin 3/4년 stagnant(02c) |
| O6 | palewire/fed-dot-plot-scraper | 28 | 활동(2026-12-10) | MIT | Python(uv) 스크레이퍼, daily GitHub Actions, `data/dotplot.csv` 출력, 소스: federalreserve.gov fomccalendars | 점도표 데이터 파이프라인 사례 |
| O7 | sergiocorreia/fedplot | 5 | last push 2023-08-08 | (license 미확인) | R 패키지(ggplot2 스타일 FOMC 차트) | stale 사례 |
| O8 | estelleou/fomc_dot_plot | 1 | last push 2022-03-16 | (license 미확인) | (미확인) | stale 사례 |
| O9 | QuantConnect/Lean | 23,173 | 활동(2026-12) | Apache-2.0 | C# 자전 거래 엔진(알고리즘 트레이딩) | adapter(TDAmeritrade 등) archived 사례(02c) |
| O10 | PyPortfolioOpt | 6.2k | - | - | Python 포트폴리오 최적화(efficient frontier/Black-Litterman/HRP) | 02a 확인 |
| O10b | ranaroussi/quantstats | 8,120 | - | - | Python 포트폴리오 통계/리포트 | 02b 확인 |
| O11 | vectorbt | 10,314 | - | - | Python 백테스팅/시뮬레이션 | 02b 확인 |
| O12 | Firefly III | 25,584 | - | AGPL-3.0 | PHP 개인 재무 관리 | CSV importer 반복 파손 이슈(02d F23: #5456/#10923/#307/#12710) |
| O13 | Actual Budget | 31,063 | - | - | 자체 예산 앱 | automation/Plaid 요청 부재(02d) |
| O14 | OpenBB | 76,980 | - | Apache-2.0(README) / NOASSERTION(GitHub 메타데이터, 불일치 명시) | Python 금융 데이터/분석 플랫폼 | 02b 확인 |
| O15 | beancount/fava | 2,654 | - | - | 복식부기 + Fava UI(투자 계정 뷰) | 02b 확인 |
| O16 | redstreet/fava_investor, redstreet/fava_tax_loss_harvester | - | - | - | Fava 플러그인: TLH 분석, ticker별 unrealized loss | 02b 확인 |
| O17 | rkfg/regolancer | - | - | - | 리밸런싱 CLI(레거시) | 02b 확인 |
| O18 | shreysrins/bond-calculator | - | - | - | 채권 가격/수익률 계산기 | 02b 확인 |
| O19 | Astro+Chart.js 대시보드군(kurkle/astro-chartjs-editor, rodneylab/svelte-chartjs, christianmcld/cco-dashboard 등) | - | - | - | Astro island + Chart.js 통합 사례 | 02b 확인 |

### 2.2 Open소스 선정 평가(대상별)

- **O1 ghostfolio**: V1 충족(개인 재무 트래킹 + 배분/성과 도구), V2 대비 "계층 분리(NestJS+Prisma+Redis, Nx, PWA)" 모델이 유사하게 옮길 수 있는 대규모 참고, V3 활성(stars 9.9k), V4 이슈로 검증 실패 사례 다수(#5924 데이터 수집 실패, #3171 환율 없음, #3381 activity별 asset profile 생성 오류, #1612 locale 미반영, discussion #1072 stock splits 4년 미구현 → 사용자 이탈), V5 AGPL-3.0.
- **O2 maybe**: V1 부분(개인 재무+ETF 트래킹), V2 미확인, V3 아카이브(부활 실패), V4 스타 54k지만 archived로 유지보수 실패, V5 AGPL-3.0.
- **O3 Gekko**: V1 다르(트레이딩 봇), V2 다르, V3 archived, V4 메인테이너 소진 사례(02c), V5 MIT.
- **O4 freqtrade / O9 Lean**: V1 다르(전략 최적화), V3 활성, V5 GPL-3.0/Apache.
- **O5 Superalgos**: V1 다르(시각화/자동화), V3 push는 있으나 release 2년 공백+plugin stagnant → V3 판정 아니다.
- **O6 palewire**: V2 데이터 파이프라인 패턴(일일 스크레이프, lockfile, CSV commit) 대용.
- **O7/O8**: V1 점도표 시각화만, V3 stale.
- **O10b quantstats / O11 vectorbt / O14 OpenBB(02b)**: V1 다름(분석·백테스트 플랫폼), V2 부분(통계 리포트·데이터 플랫폼 구조 참고), V3 활성, V5 Apache-2.0(OpenBB는 GitHub 메타데이터 NOASSERTION과 README Apache-2.0 불일치 명시).
- **O15 fava / O16 fava_investor·fava_tax_loss_harvester(02b)**: V2 직접 전이 가능 — beancount 데이터 위에 TLH 분석(unrealized loss, ticker별) 플러그인 패턴은 본 프로젝트 Track B1(세금 맥락) 설계 근거. V5 라이선스 확인.
- **O18 shreysrins/bond-calculator(02b)**: V2 채권 가격/수익률 산식 참고. V3/V4 미확인.

---

## 3. 카테고리 3 — 인접 도메인 베스트 프랙티스

(도메인 다른 제품/기술에서 UX·데이터 동기화·성능 최적화·확장 구조를 차용할 만한 사례. 대부분 02c 조사 결과를 원천 출처와 함께 인용)

| # | 사례 | 차용 내용(구체 메커니즘) | 출처 |
|---|---|---|---|
| P1 | FRED API rate limit | "Up to 120 requests per minute" → 429 + temporary block. sync가 13 series를 병렬 호출 시 ceiling 유지 필요 | https://fred.stlouisfed.org/docs/api/fred/errors.html(02c 인용) |
| P2 | Chart.js vs ECharts | Chart.js 4.4.1: 197,507 bytes min / 67,261 bytes gzip(1 dep @kurkle/color 15,322); ECharts 5.6.0: dist 1,034,102 bytes, 의존 total 약 1.96MB | Bundlephobia/jsDelivr(02c) |
| P3 | Chart.js decimation | plugin options: enabled default false, algorithm 'min-max', samples default canvas width, threshold default 4×canvas width; 요건 dataset indexAxis 'x', line dataset, parsing:false | https://www.chartjs.org/docs/latest/configuration/decimation.html(02c) |
| P4 | Chart.js performance tips | parsing:false + normalized:true 최속; animation:false 시 line Path2D caching; web worker 렌더 시 resize 수동 `chart.resize()` 필요, OffscreenCanvas 변환 전제 | https://www.chartjs.org/docs/latest/general/performance.html(02c) |
| P5 | Gemini API rate limit | 3축 RPM/TPM/RPD, 적용 단위는 project(API key 아님), RPD reset midnight Pacific, 429 RESOURCE_EXHAUSTED 시 short backoff 후 fallback | https://ai.google.dev/gemini-api/docs/rate-limits(02c) |
| P6 | GitHub Actions schedule | schedule는 Actions 부하 시 지연·queued job drop 가능, 최소 간격 5분, public repo 60일 무활동 시 자동 비활성화 | https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows(02c) |
| P7 | Cloudflare Pages build cache | retention 7일(마지막 read 후), 프로젝트당 10GB; Astro는 node_modules/.astro 자동 캐시 대상 | https://developers.cloudflare.com/pages/configuration/build-caching/(02c) |
| P8 | Astro islands | client:* directive 붙은 island만 hydrate; client:visible/client:idle로 무거운 island 지연 로드 분리 가능 | https://docs.astro.build/en/concepts/islands/(02c) |
| P9 | 폰트 로딩 | 웹폰트 미도착 시 Chromium/Firefox 최대 3초 text rendering block, Safari indefinite; CJK glyph 10,000+ | https://web.dev/articles/font-best-practices(02c) |
| P10 | i18n routing | Astro 공식 패턴: prefixDefaultLocale:false → default locale 접두사 없음, 정적 미들웨어에서 URL 기반 locale 판정 | https://docs.astro.build/en/guides/internationalization/(02c) |
| P11 | palewire/fed-dot-plot-scraper | 일일 GitHub Actions 스크레이프(federalreserve.gov fomccalendars), uv lockfile, 출력 CSV commit, MIT | README(직접 확인) |
| P12 | Wealthfront Bond Ladder 인터랙션 | ladder duration 입력 → yield 범위 산출, tax-equivalent 계산에 state/income/filing status 입력, 범위 비교표 제공 | https://www.wealthfront.com/automated-bond-ladder(직접 확인) |
| P13 | Portfolio Visualizer tactical models | 입력 트리거(moving average/momentum/valuation/volatility target) → 가중치 갱신 모델 제공 | https://www.portfoliovisualizer.com/(직접 확인) |

---

## 4. 카테고리 4 — 실패·정체 사례

| # | 사례 | 결과(구체) | 원인(구체) | 반영 시점 |
|---|---|---|---|---|
| X1 | Gekko(askmike/gekko) | archived=true, stars 10,180, last push 2020-02-16, last release 2018-12-02 | 단일 메인테이너 소진(작성자 Folkvang 이적, "haven't been able to keep up"), rip-off 유튜버 영상 200,000 views | V3 실패 |
| X2 | maybe-finance/maybe | archived, last push 2025-07-24 | 스타 54k에도 아카이브(Jul 27, 2025) | V3 실패 |
| X3 | Superalgos | latest release 2024-11-02(2년 공백), plugin 3/4 stagnant(2023) | push는 유지되나 release cadence 죽음 | V3 측정 지표 부정확 |
| X4 | fedplot(sergiocorreia) | 5 stars, last push 2023-08-08 | niche 수요 부족 | V3 stale |
| X5 | estelleou/fomc_dot_plot | 1 star, last push 2022-03-16 | 약 4.8년 stale | V3 stale |
| X6 | ghostfolio discussion #1072 (stock splits) | 4년간 자동화 미구현 → 사용자 "포트폴리오 go completely messed", 일부 Wealthfolio 이탈 | 비즈니스 이벤트(분할) 미처리 | V4 이탈 사례 |
| X7 | ghostfolio issues #5924/#3171/#4862 | Trackinsight 데이터 수집 실패, 환율 없음로 화면 죽음, 통화 표시 오류 | 외부 데이터 provider(FX) 장애가 전 앱 중단 | 외부 의존성 취약 |
| X8 | Firefly III issues #5456/#10923/#307/#12710 | CSV importer 버전 간 호환성 파손, 대형 CSV 실패 | data-ingestion 결함 반복 | V4 |
| X9 | Coinbase Pro | disabled(2023-12-01, 발표보다 1년 앞당김) | 플랫폼 API deprecation | 외부 의존성 |
| X10 | Alpha Vantage | 다수 endpoint premium wall | free tier 축소 | 외부 의존성 |
| X11 | CoinGecko | demo 10,000 calls/mo, 100 calls/min, overage $250/500k | quota 철저 | 외부 의존성 |
| X12 | WiseBanyan | 인수(Axos, 2019-03-04) 후 브랜드 소멸 | 브랜드 인수 | V5(브랜드 종속 회피) |
| X13 | Acorns | 2017 FINRA censured/fined, subscription 모델 비판, SPAC 철회 | 수수료 구조 | 가격 민감 |
| X14 | M1 Finance | 소액 계좌($10k 미만) $3/월 부과 → 사용자 이탈 | 프라이어 예외 | 비용 구조 |

---

## 5. 자율 선정(핵심 대상)

선정 기준 적용 결과, 벤치마킹 가치가 가장 높은 핵심 대상 5개:

| 순위 | 대상 | 선정 근거(구체) |
|---|---|---|
| S1 | Wealthfront(+Automated Bond Ladder) | C2/C3에서 cash 대안(3.80% base APY, Treasuries state tax exemption, ladder yield 4.15~4.61%)·bond ladder 인터랙션(입력→산출→비교표)이 현재 "보유 미국채 매각" 영역의 대안 패턴. 02d에서 cash yield 유혹·로보 대비 이탈 트리거로 검증됨 |
| S2 | Portfolio Visualizer | C1 tactical allocation 모델(추세추종/모멘텀/밸류/변동성 타깃)과 Monte Carlo/efficient frontier 패턴. 다만 트리거가 가격 지표임을 감안해 현재 프로젝트와 "트리거 대칭"만 부분 차용 |
| S3 | Ghostfolio | OSS 자체 재무 대시보드의 계층 구조(Nx/Angular/NestJS/Prisma/Redis)·PWA/Dark Mode 등 확장 구조 참고. 이슈 X6/X7/X8로 대시보드 실패 사례 학습 |
| S4 | FRED FEDTARMD series + palewire/fed-dot-plot-scraper | 데이터 소스/파이프라인 패턴: Fed 공식 시리즈 사용과 일일 스크레이프 패턴(02c A1-1/A1-4/P11). 현재 프로젝트는 FEDTARMD 사용 중이며 palewire는 대체 파이프라인 후보 |
| S5 | Chart.js | P2/P3/P4로 bundle(67KB gzip)·decimation·worker 전략 확인. ECharts(1MB min)는 과다로 제외(02c A2-1) |

### 제외 사유

- Gekko/maybe/fedplot/fomc_dot_plot(4): 동일 문제 미충족 + 부활 실패(V3/V4).
- Superalgos(5)/Lean(9)/freqtrade(4): V1(동일 질문) 미충족, 도메인 다름.
- ETF 전체별 도구(Fidelity 등 C6): 접근 불가, 미확인으로 제외(미확인 표기).

---

## 6. 원천 출처 목록(조사 파일 외 부가)

- https://www.portfoliovisualizer.com/
- https://www.wealthfront.com/ / https://www.wealthfront.com/automated-bond-ladder
- https://www.betterment.com/
- https://fred.stlouisfed.org/series/FEDTARMD
- https://github.com/ghostfolio/ghostfolio (README, issues #5924/#3171/#4862/#1612/#3381, discussion #1072)
- https://github.com/maybe-finance/maybe (archived banner)
- https://github.com/askmike/gekko (archived banner)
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
- https://www.betterment.com (iOS 4.77★ aggregate, 02d)
- https://home.treasury.gov/ (02a: Daily Treasury Rates 1Y 3.77% / 2Y 3.88% / 30Y 4.98%)
- https://www.investing.com/central-banks/fed-rate-monitor (02a)
- https://apps.apple.com/us/app/betterment-invest-save-money/id393156562 (02a/02d)
- https://apps.apple.com/us/app/wealthfront-save-and-invest/id816020992 (02a/02d)
- https://github.com/runarroussi/quantstats / https://github.com/polakowo/vectorbt / https://github.com/OpenBB-finance/OpenBB (02b)
- https://github.com/beancount/fava / https://github.com/redstreet/fava_investor / https://github.com/redstreet/fava_tax_loss_harvester / https://github.com/rkfg/regolancer (02b)
- https://github.com/shreysrins/bond-calculator / https://github.com/QuantConnect/Lean (02b)
- https://news.ycombinator.com/item?id=40939869 (02d)
- https://www.reddit.com/r/Bogleheads/comments/1qwh81j/why_im_considering_moving_away_from_a_target_date (02d)
