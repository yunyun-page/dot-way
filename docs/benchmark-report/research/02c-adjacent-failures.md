# 02c. Adjacent-Domain Best Practices & Failure/Stagnant Cases (Benchmark Report)

Target benchmark: dotway.yunyun.page — 단일 페이지 Astro SSG(`output: static`) + React island(`client:load`) + Chart.js, GitHub Actions cron 6h FRED 수집·커밋·Cloudflare Pages 재배포, Gemini free-tier AI 브리프 fallback chain, URL 공유 시나리오 상태.
조사일: 2026-12-26. 웹검색(websearch)이 429 rate-limited로 대부분 webfetch/GitHub MCP/npm API/한 Algolia API로 검증. **UNVERIFIED 미확인** 표기는 출처 미확보 항목.

---

## A. Adjacent best practices (domain 다르나 패턴 차용 가능)

### A1. 데이터 동기화 파이프라인

**A1-1. GitHub Actions `schedule` 이벤트의 지연·드랍 메커니즘 (dot-way 6h cron의 직접적 리스크)**
- 출처: https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#schedule
- 메커니즘/수치: `schedule` 이벤트는 Actions 부하高峰期(매시 시작 포함)에 지연될 수 있고, 부하가 충분히 높으면 **queued job이 drop될 수 있음**. 지연 확률을 줄이려면 **시(hour)의 다른 시간대**로 cron을 배치하라고 공식 문서가 권고. cron 최소 간격 **5분**. scheduled workflow는 **default branch만** 실행되고 workflow 파일이 default branch에 있어야 실행. **Public repo에서 저장소 활동이 60일간 없으면 scheduled workflow가 자동 비활성화**됨(재활성화 필요). timezone IANA 지정 가능, DST spring-forward 시 skipped hour는 다음 유효 시간으로 advance. cron 알림은 cron 구문을 마지막으로 수정한 user에게 감.
- dot-way 차용/회피: cron `17 */6 * * *` 형태로 **:17분**에 배치해 매시 시작 부하 회피 권장(현재 `17 */6` 확인 필요). 60일 자동 비활성화 룰 → dot-way는 bot이 6h마다 커밋하므로 활동 유지됨(오히려 bot push가 repo 활동으로 간주되어 schedule 보호). 실패 시 재실행은 수동 `workflow_dispatch` 여분 트리거 유지.

**A1-2. Idempotent commit bot + 재시도 라이브러리 채택 수치**
- 출처: https://github.com/stefanzweifel/git-auto-commit-action (stars 2,594, pushed 2026-12-21, GitHub MCP 검색) ; npm API https://api.npmjs.org/downloads/point/last-week/p-retry (74,400,478/week, 2026-12-19~25) ; axios-retry 9,518,687/week
- 메커니즘/수치: git-auto-commit-action은 변경이 있을 때만 커밋하는 idempotent bot의 de facto 표준(2.6k stars, 활발 유지). p-retry 주간 다운로드 **7,440만**, axios-retry **952만** — 재시도 패턴의 사실상 표준 라이브러리 채택 규모.
- dot-way 차용: sync bot은 `git diff --exit-code` 후 커밋(no-op commit 방지), 실패 step에 p-retry 스타일 지수 백오프 + `Retry-After` 존중. dot-way repo bot 커밋 메시지 `chore(data): ... [skip ci]`는 deploy 트리거 회피 설계가 이미 모범 사례와 일치.

**A1-3. Cloudflare Pages 빌드 캐시 (6h 재배포 비용 경감)**
- 출처: https://developers.cloudflare.com/pages/configuration/build-caching/
- 메커니즘/수치: Pages build caching(V2/V3 build system 필요)은 npm `.npm`, yarn `.cache/yarn`, pnpm 스토어, bun 캐시 자동 캐시. **Astro는 `node_modules/.astro` 자동 캐시 대상** (프레임워크 표). 제한: **retention은 마지막 read 후 7일** 경과 시 purge(생성 후 7일 unread도 purge), 프로젝트당 **10GB** 할당, 초과 시 LRU 삭제.
- dot-way 차용: Pages 프로젝트 Settings > Build > Build cache 활성화 필요(미활성 시 6h마다 npm install 재수행). 단, 7일 retention 때문에 휴면 후 첫 빌드는 캐시 miss — FOMC 공백기(8주) 후 첫 sync 빌드가 느려질 수 있음(사전 warm build 고려).

**A1-4. FRED API rate limit 실측 (fallback/backoff 설계 기준)**
- 출처: https://fred.stlouisfed.org/docs/api/fred/errors.html (FRED® API Errors 페이지)
- 메커니즘/수치: **429 Too Many Requests — "Up to 120 requests per minute are allowed before being served a 429"**, 미준수 시 **temporary block** 가능. 오류 코드 400/404/**423 Locked**/429/500. API key는 앱별 distinct key 권장(https://fred.stlouisfed.org/docs/api/api_key.html).
- dot-way 차용/회피: cron 1회에 series/observations 다수 호출 시 120/min ceiling 유지(6h마다 소수 series이므로 여유), 429 수신 시 지수 백오프 + block 풀릴 때까지 대기, FRED "contact us to exceed limit" 정책상 한계 초과 요구는 불가 → 데이터 지연 시 stale snapshot fallback(이미 설계) 유지.

### A2. 차트 퍼포먼스

**A2-1. Chart.js vs ECharts 번들 크기 실측**
- 출처: Bundlephobia API https://bundlephobia.com/api/size?package=chart.js@4.4.1 → chart.js 4.4.1 **size 197,507 bytes min / gzip 67,261 bytes**, dependency @kurkle/color 15,322 bytes(1 dep). jsDelivr data API https://data.jsdelivr.com/v1/packages/npm/echarts@5.6.0 → echarts 5.6.0 **dist/echarts.min.js 1,034,102 bytes**(≈1.03MB), echarts.common.min.js 664,311 bytes, echarts.simple.min.js 469,733 bytes, zrender 포함 dependencySizes 약 1.96MB(번들포비아 추정치). chartjs/Chart.js stars 67,913, pushed 2026-12-26(활발, GitHub MCP).
- dot-way 차용: Chart.js 유지 정당(점도표·채권 차트에 ECharts 1MB는 과함). ECharts 선택 시 simple build 470KB라도 Chart.js 67KB gzip의 7배.

**A2-2. Chart.js decimation plugin 기본값·요건 (대용량 history 대응)**
- 출처: https://www.chartjs.org/docs/latest/configuration/decimation.html
- 메커니즘/수치: plugin `options.plugins.decimation` — enabled default **false**, algorithm `'min-max'`(default)/`'lttb'`, `samples` default **canvas width**(1 sample/pixel), `threshold` default **4 × canvas width** 초과 시 decimation 발동. 요건: dataset indexAxis `'x'`, line dataset, X axis linear 또는 time, **parsing: false**, dataset mutable(plugin이 dataset._data 보존 후 data 재정의), threshold 초과 points. lttb는 trend 유지에 최적, min-max는 peak 보존(noisy 신호, pixel당 최대 4 points).
- dot-way 차용: TLT/IEF/AGG 일별 history 수천 포인트 스크롤 시 decimation plugin enabled+parsing:false+indexAxis x로 켜고, zoom 시 threshold 재계산 구조 확인.

**A2-3. Chart.js 공식 performance tips (canvas resize/web worker)**
- 출처: https://www.chartjs.org/docs/latest/general/performance.html
- 메커니즘/수치: parsing:false + `normalized: true`(unique/sorted/consistent indices)로 최속; `animation: false` 시 line은 **Path2D caching** 사용(CPU/렌더 감소, update 1회만); scales min/max 명시 시 range 계산 생략; `ticks.sampleSize`로 label subset 샘플링; Bézier 기본 비활성; draw 중 자동 decimation는 tension/stepped/borderDash 기본값일 때만; spanGaps true segmentation 제거; pointRadius 0; **web worker rendering: `canvas.transferControlToOffscreen()` → OffscreenCanvas를 Chart constructor에 전달**, main thread 분리, 단 **resize는 worker에서 수동 `chart.resize()` 필요**(OffscreenCanvas event listener 없음), DOM 접근 불가 → DOM 사용 plugin/마우스 인터랙션 미작동, 함수 포함 config 전달 불가(ArrayBuffer transfer 권장), 구형 브라우저 fallback 필수. "Resizing the chart must be done manually" 예시 코드 명시.
- dot-way 차용: island 차트 resize 핸들러 debounce + Chart.js resize 호출(container size observer), heavy 계산(점도표 19명×3년)은 OffscreenCanvas worker로 분리 검토하되 DOM tooltip 유지 위해 fallback 분기. responsive/maintainAspectRatio 세부값은 미확인(UNVERIFIED 미확인) — docs responsive 페이지 미조회.

### A3. Rate-limit-resilient API client

**A3-1. Gemini API rate limit 3축(RPM/TPM/RPD) 구조와 free-tier 실측**
- 출처: https://ai.google.dev/gemini-api/docs/rate-limits (aistudio.google.com/docs/rate-limits 동일)
- 메커니즘/수치: limit은 **RPM / TPM / RPD** 3축, 어느 하나 초과 시 error(RPM 20에서 21번째 요청 error 예시). **적용 단위는 project(API key 아님)**. **RPD quota는 midnight Pacific time에 reset**. error `429 RESOURCE_EXHAUSTED`. spend-based limit Tier1 **$10/10분 rolling**(Free N/A). Grounding Google Search Gemini 3+ default **1,500 RPD/project**. Free tier 실측 예: gemini-transcribe-1 Free **30 RPM / 100,000 TPM / 300 RPD**; Gemini Live 1 Free **5 RPM / 65,000 TPM / 20 RPD**; Gemini Live Duplex 1 Free **concurrent 1 / 5 RPD**. Tier 업그레이드: Prepay $5(Tier1)/$100(Tier2)/$1,000(Tier3). Flash 계열 text model free-tier RPD 구체값은 페이지 truncation으로 미확보 **UNVERIFIED 미확인**(AI Studio dashboard https://aistudio.google.com/rate-limit 에서 확인).
- dot-way 차용: fallback chain은 **RPD 단위 예산**으로 설계(일별 브리프 N회 × 모델별 RPD), reset midnight Pacific 기준 자정 이후 첫 호출 유의, project 단위 limit이므로 key 분리 무의미(project 분리 필요), 429 RESOURCE_EXHAUSTED 수신 시 짧은 backoff 후 fallback 모델로 즉시 전환(공식 안내 "Wait and retry after a short period").

**A3-2. exponential backoff OSS 채택 규모 (A1-2와 중복)**
- p-retry 7,440만/week, axios-retry 952만/week (npm API). dot-way: FRED·Gemini 클라이언트에 p-retry(또는 내장 재시도) + jitter 적용, retry-after 헤더 우선.

### A4. Static-site performance

**A4-1. Astro islands 아키텍처 코드분할 원리 (dot-way 구조의 근거)**
- 출처: https://docs.astro.build/en/concepts/islands/
- 메커니즘/수치: Astro는 UI 컴포넌트를 기본 **HTML/CSS로만 렌더, client JS 자동 제거**; `client:*` directive 붙인 island만 hydrate. island 간 parallel 로드·격리 hydration("header interactive immediately without waiting for heavier carousel"). client:idle(브라우저 idle), client:visible(viewport 진입 시에만 로드 — 안 보면 아예 안 로드). islands architecture 용어 Etsy Katie Sylor-Miller 2019 → Jason Miller 2020-08-11 문서화(Preact). server islands(`server:defer`)는 static output과 무관(어댑터 필요)하나 fallback placeholder로 layout shift 방지 예시.
- dot-way 차용: DotWayApp island `client:load` 외 무거운 차트 island는 client:visible/idle 분리 검토(현재 단일 island 구조라면 점도표·채권 차트 lazy 분할).

**A4-2. 폰트 로딩/CLS 최적화 수치 (Inter·Newsreader·한글 폰트)**
- 출처: https://web.dev/articles/font-best-practices
- 메커니즘/수치: Chromium/Firefox는 웹폰트 미도착 시 **최대 3초 text rendering block**(기본), **Safari는 indefinite block**. font-display 표: block(block 2-3s/infinite swap), swap(0ms/infinite), fallback(100ms/3s), optional(100ms/none). WOFF2는 Brotli로 **WOFF 대비 30% 더 압축**. glyph 수: Latin 폰트 100~1,000 glyphs vs **CJK 10,000+ glyphs**(한글 포함 CJK 계열 최적화 난이도 명시). unicode-range+subsetting(Google Fonts는 언어별 자동 subset 제공), preload는 unicode-range 무시 주의, self-host는 CDN+HTTP/2 전제, icon font는 CLS 위험→SVG 권장, fallback↔webfont 간 shift는 `size-adjust`로 저감. Web Almanac: third-party 폰트가 first-party보다 빠른 render 사례(2020 fonts fig-7).
- dot-way 차용: Inter/Newsreader Latin subset self-host 또는 Google Fonts unicode-range 활용, 한글 폰트는 subset 또는 system-ui fallback + size-adjust 보정으로 CLS 방어, font-display optional(본문)/swap(브랜드) 조합, preconnect fonts.gstatic.com crossorigin. 구체 LCP/CLS 수치 케이스스터디(엔지니어링 블로그)는 검색 제한으로 미확보 **UNVERIFIED 미확인**.

**A4-3. 인접 생존 사례: ProjectionLab(반대 사례—free 도구의 유료화·유지)**
- 출처: https://news.ycombinator.com/item?id=42450913 (Show HN: 4년 bootstrapped financial planning tool 30k MAUs, 2024-12-18, 65 points)
- 수치: solo engineer, 4년, 연간 **6,139 commits / 221,484 insertions / 116,255 deletions**, 고객 2배, 무외부자금, Vue 2→Vue 3, Vue CLI→Vite, Vuetify 2→3, Vuex→Pinia, Jest→Vitest, Firebase Namespaced→Modular API, **Vike+SSG for marketing site**, JS→TS 65% 전환.
- dot-way 차용: SSG 마케팅/서비스 단일 페이지라도 의존성 마이그레이션(Chart.js major, Astro major) 주기적 수행; 단일 유지보수자 가정 시 커밋/릴리스 지표로 건강도 측정(아래 B1-2와 연결).

### A5. i18n bilingual(EN/KO)

**A5-1. Astro i18n routing 패턴 (dot-way en root + ko/ 미러 정당화)**
- 출처: https://docs.astro.build/en/guides/internationalization/
- 메커니즘/수치: locales+defaultLocale 구성; **prefixDefaultLocale: false(기본)면 default locale은 접두사 없음**, 나머지 locale만 `/[locale]/` 접두사 — dot-way(en root, ko/)와 동일 패턴이 공식 기본값. fallback per-language: `i18n.fallback {fr:"es"}` 미번역 페이지 404 대신 es 콘텐츠, fallbackType redirect(기본)/rewrite(v4.15). routing:"manual"(astro 4.6)는 미들웨어 직접 구현. domains 옵션은 **output:"server" 필수 + prerendered page 없어야** → static dot-way에서는 불가(제한 명시). browser detection: `Astro.preferredLocale`는 on-demand 페이지에서만, static prerendered 페이지는 `Astro.currentLocale`(URL 기반). custom locale paths: 다수 browser codes(`fr-BR`,`fr-CA`)를 하나 path `/fr/`로 매핑 가능.
- dot-way 차용: KO 미번역 키 fallback rewrite로 404 방지(i18n.fallback ko→en + fallbackType rewrite) — 단 check-i18n이 키 집합 동일을 강제하므로 미번역 상황은 드묾. `Astro.currentLocale`로 island locale prop 전달(이미 `locale` prop 설계).

**A5-2. Node ICU locale 데이터 pitfall (KRW 등 locale formatting)**
- 출처: https://nodejs.org/api/intl.html (Node v26 docs)
- 메커니즘/수치: Node ICU 빌드 옵션 none/system-icu/small-icu/full-icu(default). **small-icu는 English-only ICU data** — `Intl` partial, `Number.prototype.toLocaleString()`/`Date.prototype.toLocale*String()` **partial (English-only)**; 예시: small-icu에서 `Intl.DateTimeFormat('es')` month long이 "enero" 대신 "M01" 또는 "January" 출력. full-icu가 official binaries 기본. runtime 보완: `NODE_ICU_DATA`/`--icu-data-dir`, full-icu npm module. 검출 snippet: `Intl.DateTimeFormat('es').format(date) === 'enero'`로 full ICU 확인.
- dot-way 차용: CI Node 22 setup-node official binaries(full-icu 기본)이면 서버측 KO formatting 안전하나, 커스텀 빌드/경량 runtime(small-icu) 사용 시 KRW·KO grouping silently English fallback 위험 → CI에 locale smoke test 추가. locale별 grouping/dot-decimal pitfall 세부(MDN Intl.NumberFormat)는 미조회 **UNVERIFIED 미확인**.

---

## B. Failure/stagnant cases

### B1. abandoned fintech OSS

**B1-1. Gekko(askmike/gekko) archived — 단일 메인테이너 소진·생태계 악용**
- 출처: https://github.com/askmike/gekko README(최상단 "This repo is not maintained anymore") + https://medium.com/@gekkoplus/archiving-open-source-gekko-dba02e6efc7 (2020-02-16) + GitHub API(archived=true, stars 10,180, created 2013, last push 2020-02-16, last release v0.6.8 published 2018-12-02)
- 원인/수치: 작성자 Mike van Rossum이 트레이딩 회사 Folkvang으로 이동, "haven't been able to keep the project up to date in the last few months… don't have the time and energy", malware 포함 Gekko 다운로드 유포(트위터 인용), 유튜버 Siraj Raval이 코드를 자신 이름으로 rip-off한 영상 **200,000 views**, exchange "coming and going" 생태계 변화, PR/문서에 자신의 비전을 엄격히 강제. repo는 read-only 유지, forks는 활발 주장.
- dot-way 회피: 단일 메인테이너 OSS 의존 금지(Chart.js는 67.9k stars corporate-backed 아님 단 커뮤니티 활발—위험 낮음), 서비스 로직은 dot-way repo 자체 보유(이미 quant engine 독립), fork/rebrand 위험 있는 컴포넌트(헤더 마크)는 자체 SVG.

**B1-2. Superalgos activity decline — push는 살아도 release/plugin은 죽음**
- 출처: GitHub MCP 검색(Superalgos/Superalgos pushed 2026-12-24, stars 5,874, open issues 121) + releases API(latest release Superalgos-v.1.6.1 published **2024-11-02**) + plugin repos pushed_at: Network-Plugins **2023-09-01**, Foundations-Plugins **2023-11-14**, TensorFlow-Plugins **2023-09-01**, Governance-Plugins 2026-10-08.
- 메커니즘/수치: main repo push는 bot/유지보수 커밋으로 계속되지만 **실질 기능 출시(release)는 2년 공백**, 플러그인 4개 중 3개가 3년 이상 stagnant. 건강도 지표는 push가 아니라 release cadence·plugin freshness.
- dot-way 차용: dot-way의 6h bot 커밋(`[skip ci]`)은 push 활동을 위장할 수 있음 → 자체 SLO를 **배포 성공·데이터 신선도(스냅샷 timestamp)**로 측정(VERIFICATION.md TC 매트릭스 활용). 의존 컴포넌트(Chart.js 플러그인 등) last-release 모니터링 자동화 권장.

**B1-3. QuantConnect Lean — adapter graveyard vs open-core adapter 전략**
- 출처: GitHub MCP 검색 QuantConnect org repos: Lean stars 23,173 pushed 2026-12-24(활발), open issues 389; **Lean.Brokerages.TDAmeritrade archived last push 2024-11-27**, Lean.Brokerages.FXCM archived(last push 2019-06-18), LeanReportCreator archived(2020-02-02); 신규 Brokerages.Tastytrade repo created 2025-05-09 pushed 2026-12-24(교체 투자 지속). Lean.DataSource.FRED pushed 2026-12-22(FRED datasource plugin 운영). HN comment jaredbroad(QuantConnect CEO) 2022-09-20 https://hn.algolia.com item 32911803: **15 brokerage integrations open-source = 약 7년×12명 엔지니어 분량, IB connector $20B notional / 200,000 live deployments**.
- 메커니즘/수치: brokerage API shutdown(예: TD Ameritrade→Schwab migration 시점 전후 2024-11 archived; 원인 세부 미확인 **UNVERIFIED 미확인**)으로 adapter가 죽고, org는 새 adapter repo로 재생성. 정책: connector는 표준 인터페이스 플러그인("device drivers")으로 한 번 작성·공개.
- dot-way 차용: FRED adapter를 plugin 경계로 분리(이미 services/fred 오케스트레이션), provider 교체 시 repo/issue 단위로 archived 처리하고 교체 adapter 즉시 이관하는 패턴 차용.

### B2. robo-advisor shutdowns

**B2-1. big bank robo exit wave (Goldman·UBS)**
- 출처: https://en.wikipedia.org/wiki/Robo-advisor (consolidation 문단, ref Bloomberg 2024-04-22 archived "Goldman Ditches Robo-Investing for Masses in Sale to Betterment"; Barron's "UBS to Close Robo-Advisor. It's the Latest Big Bank to Throw in the Towel" https://www.barrons.com/advisor/articles/ubs-to-close-robo-advisor-45ba41cb — 본문 401 paywall로 날짜 미확인 **UNVERIFIED 미확인**)
- 수치/메커니즘: mid-2020s consolidation; Goldman Marcus Invest → Betterment 매각(2024-04-22 Bloomberg); UBS Advice Advantage robo closure announced. 업계: robo fee 0.2~1.0% AUM vs 전통 planner 평균 1.35%; end-2015 전 세계 robo $60B AUM.
- dot-way 회피: 수수료/AUM 경제성 없는 무료 단일 페이지 서비스는 bank exit wave와 무관하나, "뉴스 브리프 AI" 같은 유료화 경쟁자보다 **즉시 판정(decision)이라는 코어 가치** 유지 필요.

**B2-2. WiseBanyan — 독립 free robo 브랜드 소멸(인수·리브랜드)**
- 출처: https://en.wikipedia.org/wiki/Axos_Financial Acquisitions 표 #6: **March 2019 WiseBanyan (rebranded as Axos Invest)**; ref Business Wire press releases: "Axos Financial, Inc. Completes WiseBanyan Acquisition" 2019-03-04, "Axos Financial rebrands its WiseBanyan subsidiary as Axos Invest" 2019-10-09.
- 메커니즘: 무료($0 fee) robo WiseBanyan이 은행 지주 Axos에 인수 완료(2019-03-04) 후 7개월 만에 브랜드 소멸·Axos Invest로 리브랜드. "WiseBanyan shutdown"은 shutdown보다 brand absorption에 가까움(이후 Axos Invest 서비스 중단 여부 **UNVERIFIED 미확인**).
- dot-way 차용: 브랜드 종속 없이 도메인 dotway.yunyun.page 유지, 서비스 중단 시 snapshot·판정 로직은 repo에 남으므로 재현 가능(OSS화 가치).

**B2-3. Acorns — subscription fee 비판·규제·SPAC 철회**
- 출처: https://en.wikipedia.org/wiki/Acorns_(company)
- 수치/메커니즘: 2020 Fortune Impact 20 **8.2M customers**, 2022 **AUM $6.2B**; subscription model이 소액 계좌에 **high effective cost**라는 비판(InvestmentNews "Fees on Savings Apps Can Add Up", ref 21); **2017 FINRA censured·fined** customer records 유지 실패(ref 22); SPAC merger $2.2B valuation(2021-05 CNBC) **canceled 2022-01 market conditions**(MarketWatch). ~$100M VC 누적.
- dot-way 회피: fee 구조 없음(무료)이 비판 회피지만 규제 기록(재무 수치 표시)과 사용자 데이터 recordkeeping 테스트 강화.

### B3. dot-plot/rate tools stagnant

**B3-1. fedplot(sergiocorreia) dormant**
- 출처: GitHub MCP https://github.com/sergiocorreia/fedplot stars 5, last push **2023-08-08**("R package to create ggplot2 charts in the style used by the Fed's FSR"); HN danluu.com/seo-spam 댓글(2023-12-31, hn.algolia objectID 38823459)에서 "fedplot" 검색 사례로 언급.
- stagnant ~3.4년. niche Fed-style plotting 도구는 FOMC 주기(연 8회) 외 수요 부족으로 유지 안 됨.

**B3-2. estelleou/fomc_dot_plot stale**
- 출처: GitHub MCP https://github.com/estelleou/fomc_dot_plot stars 1, last push **2022-03-16** — 약 4.8년 stale dot plot repo.
- dot-way 차용/회피: 점도표 자체를 "도구"로 파는 것이 아니라 ETF 배분 판정이라는 **FOMC 비의존 evergreen 로직**과 결합(이미 설계) — dot plot rendering이 stale돼도 core 판정은 FRED 데이터로 동작. HN/Reddit "dot plot tool abandoned" 스레드는 검색엔진 rate-limit으로 미확보 **UNVERIFIED 미확인**.

### B4. API dependency churn 실패

**B4-1. Coinbase Pro disabled 2023-12-01 (accelerated deprecation)**
- 출처: https://docs.cdp.coinbase.com/coinbase-business/advanced-trade-apis/faq ("Coinbase Pro has been disabled for use and all customers have been migrated as of **December 1, 2023**. This was accelerated from a prior announcement of Pro deprecation in 2024.") + changelog 2022-MAY-25(Deposit from Coinbase account endpoint Pro 계정 403).
- 메커니즘: 발표보다 **1년 앞당겨** 플랫폼 자체 disabled, unauthenticated Pro API 일부만 유지, Exchange API는 institutional 전용. Pro API 의존 bot/dashboard는 2023-12-01 일제히 파손.
- dot-way 회피: FRED API 외 보조 데이터(ETF NAV 등) 추가 시 provider shutdown 가정, snapshot commit으로 rebuild self-heal(이미 6h 커밋 구조).

**B4-2. Alpha Vantage monetization churn (free tier 축소·premium wall)**
- 출처: https://www.alphavantage.co/documentation/ (endpoint별 Premium 표기: TIME_SERIES_INTRADAY premium, `outputsize=full` "available to premium keys", Daily Adjusted premium Trending 등) — free tier 구체 일일 한도 수치는 FAQ 페이지 미조회 **UNVERIFIED 미확인**.
- 메커니즘: 130+ endpoints 중 다수가 Premium; free demo key는 compact만. open-source wrapper 1000+ libraries/20+ languages 생태계 존재(의존 위험). 공식 MCP server(mcp.alphavantage.co) 제공.
- dot-way: FRED 유지(120/min 무료 명시)가 AV 대비 안정적; AV 추가 시 유료화 폭탄 가정.

**B4-3. CoinGecko quota/pricing churn 수치 (crypto dashboard API 의존 실패 교훈)**
- 출처: https://www.coingecko.com/en/api/pricing
- 수치: Demo free **10,000 calls/mo, 100 calls/min**, attribution 필수; Basic $35/mo 100k/300; overage **$250 per 500k calls**; usage alert email **80%/100%**(옵션 50%/90%); status 429 안내, error 10005 "endpoint limited to Pro subscribers"; endpoint cached 1~5분("throttle your response… wasting bandwidth"); 월 credit reset calendar month.
- dot-way 차용: quota alert 80% 로직, cache-aware polling(FRED 6h 여유), 429→fallback snapshot. crypto 계열 API는 free tier가 demo 수준이라 ETF/미국채 FRED 중심 설계 정당.

**B4-4. QuantConnect TD Ameritrade archived(2024-11) — B1-3과 중복, brokerage API shutdown 사례로 요약**
- ref B1-3. Schwab migration 전후 brokerage API 종료로 adapter archived(원인 세부 UNVERIFIED 미확인). dot-way: broker/API 어댑터 교체 시 archived→재생성 플로우(QuantConnect org 패턴) 차용.

---

## 요약 매트릭스 (dot-way 적용 우선순위)

| # | Finding | dot-way 조치 | 출처 상태 |
|---|---|---|---|
| A1-1 | schedule 지연/60일 자동 비활성 | cron :17분 배치, heartbeat bot 유지 | docs.github.com |
| A1-3 | Pages build cache 7일 retention/10GB | enable, FOMC 공백기 warm build | developers.cloudflare.com |
| A1-4 | FRED 120/min 429+block | cron 호출 ceiling 유지, backoff | fred.stlouisfed.org |
| A2-1 | Chart.js 67KB gzip vs ECharts 1MB min | Chart.js 유지 | bundlephobia/jsDelivr |
| A2-2/3 | decimation threshold 4×width, worker resize 수동 | 대용량 chart decimation on, resize debounce | chartjs.org |
| A3-1 | Gemini RPD project 단위·midnight PT reset | fallback chain RPD 예산 설계 | ai.google.dev |
| A4-2 | font-display 3s block/Safari indefinite, CJK 10k glyphs | subset+size-adjust CLS 방어 | web.dev |
| A5-2 | small-icu English-only Intl | CI locale smoke test, official binaries | nodejs.org |
| B1-2 | Superalgos release 2년 공백 | release cadence·snapshot freshness SLO | GitHub API |
| B1-3/B4-4 | adapter graveyard→재생성 패턴 | FRED adapter plugin 경계 | GitHub org |
| B4-1/3 | Coinbase Pro 2023-12-01, CoinGecko demo 10k/mo | provider shutdown 가정 snapshot self-heal | docs.cdp.coinbase.com, coingecko.com |
