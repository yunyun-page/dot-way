# 02b. OSS Repo Benchmark (Similar Projects) (Benchmark Report)

Target benchmark: dotway.yunyun.page — 단일 페이지 Astro SSG(`output: static`) + React island (`client:load`) + Chart.js, GitHub Actions cron 6h FRED 수집·커밋·Cloudflare Pages 재배포, Gemini free-tier AI 브리프 fallback chain, URL 공유 시나리오 상태.
조사일: 2026-12-26. 웹검색(websearch)이 429 rate-limited로 대부분 webfetch/GitHub MCP로 검증. **UNVERIFIED 미확인** 표기는 출처 미확보 항목.

---

## A. 유사 도메인 OSS (개인 재무 / 포트폴리오 / 트레이딩 / FOMC / Astro+Chart.js)

### A1. 개인 재무 관리 앱 (personal finance managers)

#### A1-1. ghostfolio/ghostfolio
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name ghostfolio/ghostfolio / stars 9,902 / pushed 2026-12-26 / license AGPL-3.0 / language TypeScript / archived: no / description "Open Source Wealth Management Software"
- 아키텍처 노트: README 최상단 "Open Source Wealth Management Software"; GitHub 검색 설명 "Angular + NestJS + Prisma + Nx + TypeScript" (topics 포함)
- 상위 이슈 (open, 댓글순):
  - Trackinsight data gathering failing (댓글 28)
  - [BUG] CSV import for manually created assets incorrect (댓글 27)
  - Cloning an activity that uses a manual asset creates a new asset (댓글 25)
  - [BUG] Yahoo Missing historical market data / Data Provider Error (댓글 23)
  - [BUG] Wrong performance calculation (댓글 20)
- 총 open 이슈: 177

#### A1-2. maybe-finance/maybe
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name maybe-finance/maybe / stars 약 54,135 / pushed 2025-07-24 / license AGPL-3.0 / language Ruby / archived: yes / description "The personal finance app for everyone"
- 아키텍처 노트: README "Maybe: The personal finance app for everyone", "This repository is no longer actively maintained", "fully working personal finance app that can be self hosted with Docker"
- 상위 이슈: 없음 (open 이슈 0건 — 검색 결과 없음)

#### A1-3. firefly-iii/firefly-iii
- 출처: GitHub MCP 검색 + raw README (master/readme.md)
- 메타데이터: full_name firefly-iii/firefly-iii / stars 25,584 / pushed 2026-12-26 / license AGPL-3.0 / language PHP / archived: no / description "Firefly III: a personal finances manager"
- 아키텍처 노트: README "A free and open source personal finance manager / No AI, no cloud and privacy-friendly"
- 상위 이슈 (open, 댓글순):
  - US banks data-importer, www.basiq.io (댓글 30)
  - "Link transaction" action is missing (댓글 27)
  - CAMT.052 import: Preserve ultimate creditor (UltmtCdtr) for card and payment provider transactions (댓글 17)
  - Keyboard Shortcut (at least for edit transaction) (댓글 15)
  - Sorting Incorrect (댓글 12)
- 총 open 이슈: 155

#### A1-4. actualbudget/actual
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name actualbudget/actual / stars 31,063 / pushed 2026-12-26 / license MIT / language TypeScript / archived: no / description "A local-first personal finance app"
- 아키텍처 노트: README "Actual is a local-first personal finance tool. It is 100% free and open-source, written in NodeJS, it has a synchronization element so that all your changes can move between devices without any heavy lifting."
- 상위 이슈 (open, 댓글순):
  - [Feedback]: Budget automation UI (댓글 169)
  - [Feedback] Formula Card and Formula rules (댓글 113)
  - [Feedback] Currency symbol support (댓글 77)
  - [Feedback]: Redesigned sidebar (댓글 72)
  - [Feedback] Rule action templating (댓글 67)
- 총 open 이슈: 97

### A2. 포트폴리오 분석 / 백테스트 엔진 (portfolio analytics / backtesting engines)

#### A2-1. ranaroussi/quantstats
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name ranaroussi/quantstats / stars 8,120 / pushed 2026-11-02 / license Apache-2.0 / language Python / archived: no / description "Portfolio analytics for quants"
- 아키텍처 노트: README "QuantStats: Portfolio analytics for quants" — Python 라이브러리, 포트폴리오 profiling 및 위험 지표 제공
- 상위 이슈 (open, 댓글순):
  - Can the price/returns auto-detection tell a sub-$1 price series from a return series? (댓글 10)
  - qs.plots.snapshot on a Linux Debian GNU/Linux 12 (bookworm) does't work. (댓글 5)
  - qs.stats.information_ratio() uses arithmetic mean instead of geometric (댓글 3)
  - Benchmark comparisons can pair returns covering different periods (댓글 2)
  - [bug] EOY returns vs benchmark on time range longer than 10y (댓글 1)
- 총 open 이슈: 19

#### A2-2. polakowo/vectorbt
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name polakowo/vectorbt / stars 10,314 / pushed 2026-12-24 / license NOASSERTION / language Python / archived: no / description "The research engine that gives you an unfair advantage. Run thousands of trading ideas before others finish one."
- 아키텍처 노트: README 확인됨 (master/README.md) — "The research engine that gives you an unfair advantage."
- 상위 이슈 (open, 댓글순):
  - How to access algorithm time for intraday strategies? (댓글 15)
  - please clarify dividends, reinvestment, recurring investment (댓글 12)
  - VectorBT - Telegram - Issue: ImportError: cannot import Unauthorized, ChatMigrated (댓글 10)
  - Download Data Has Problem (댓글 9)
  - multiple entry signals (댓글 6)
- 총 open 이슈: 108

#### A2-3. openbq-org/OpenBB
- 출처: GitHub MCP 검색 + raw README (develop/README.md)
- 메타데이터: full_name openbq-org/OpenBB / stars 76,980 / pushed 2026-11-29 / license: 검색 NOASSERTION / README License 섹션 Apache License 2.0 / language Python / archived: no / description "Open Data Platform for analysts, quants and AI agents."
- 아키텍처 노트: README 'Open Data Platform by OpenBB (ODP) is the open-source toolset that helps data engineers integrate proprietary, licensed, and public data sources into downstream applications like AI copilots and research dashboards. ODP operates as the "connect once, consume everywhere" infrastructure layer that consolidates and exposes data to multiple surfaces at once: Python environments for quants, OpenBB Workspace and Excel for analysts, MCP servers for AI agents, and REST APIs for other applications.'
- 상위 이슈 (open, 댓글순):
  - [FR] Signed audit receipts for MCP server tool calls (regulatory compliance) (댓글 25)
  - [IMPROVE] Add support for Interactive Brokers (댓글 13)
  - Unable to connect the OpenBB Web App (https://pro.openbb.co/app) to my own OpenBB backend API. (댓글 11)
  - [FR] macrotrends.net data availability in OpenBB (댓글 10)
  - SEC frames: latest-filed dedup returns 1000x-off NetIncomeLoss from later proxy filings (댓글 9)
- 총 open 이슈: 60

#### A2-4. QuantConnect/Lean
- 출처: GitHub MCP 검색
- 메타데이터: full_name QuantConnect/Lean / stars 23,173 / pushed 2026-12-24 / license Apache-2.0 / language C# / archived: no / description "Lean Algorithmic Trading Engine by QuantConnect (Python, C#)"
- 아키텍처 노트: "Lean Algorithmic Trading Engine by QuantConnect (Python, C#)"; 브로커리거 플러그인 구조 (02c 참조: adapter graveyard)
- 상위 이슈: 미확인 (rate limit)
- 총 open 이슈: 389

#### A2-5. freqtrade/freqtrade
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name freqtrade/freqtrade / stars 58,376 / pushed 2026-12-25 / license GPL-3.0 / language Python / archived: no / description "Free, open source crypto trading bot"
- 아키텍처 노트: README "Freqtrade is a free and open source crypto trading bot written in Python. It is designed to support all major exchanges and be controlled via Telegram or webUI. It contains backtesting, plotting and money management tools as well as strategy optimization by machine learning."
- 상위 이슈 (open, 댓글순):
  - Hyperopt results improvement request (댓글 27)
  - Suggestion Robust Montecarlo backtesting (댓글 27)
  - Binance Margin Orders (댓글 20)
  - Support take profit order same as "stoploss_on_exchange" on Binance (댓글 19)
  - Auto buy bnb when it is below a certain threshold (댓글 15)
- 총 open 이슈: 21

### A3. 세금 실손실 청산 / 리밸런싱 (tax-loss harvesting / rebalancing)

#### A3-1. beancount/fava
- 출처: GitHub MCP 검색
- 메타데이터: full_name beancount/fava / stars 2,654 / pushed 2026-12-23 / license MIT / language Python / archived: no / description "Fava - web interface for Beancount"
- 아키텍처 노트: "Fava - web interface for Beancount" (root README 미확인 → 미확인)
- 상위 이슈: 미확인 (rate limit)

#### A3-2. redstreet/fava_investor
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name redstreet/fava_investor / stars 180 / license GPL-3.0 / language Python / pushed 미확인 / archived: no / description "A comprehensive set of reports, analyses, and tools for investments, for Beancount and Fava (software for plain text, double entry bookkeeping)"
- 아키텍처 노트: README "Fava Investor aims to be a comprehensive set of reports, analyses, and tools for investments... It is developed as a collection of modules, with each module offering a Fava plugin, a Beancount library, and a shell command."
- 상위 이슈: 미확인 (rate limit)

#### A3-3. redstreet/fava_tax_loss_harvester
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name redstreet/fava_tax_loss_harvester / stars 5 / license GPL-3.0 / language Python / pushed 2020-04-30 / archived: yes / description "Tax loss harvester plugin for Fava/Beancount (personal finance)"
- 아키텍처 노트: README "Tax loss harvester extension for Fava (Beancount personal finance software). This extension has now been folded into the fava extension and will no longer be maintained here."
- 상위 이슈: 미확인 (rate limit)

#### A3-4. meta/rebalancer
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name meta/rebalancer / stars 497 / license Apache-2.0 / language C++ / pushed 미확인 / archived: no / description "Rebalancer is a domain-specific language and tool for specifying and solving assignment problems (eg, putting balls in boxes with complex rules)"
- 아키텍처 노트: README "Rebalancer is an assignment solver library... The core solver is written in C++... local search... optimal solver (mixed-integer programming)... supports FICO Xpress, Gurobi, and HiGHS."
- 상위 이슈: 미확인 (rate limit)

#### A3-5. rkfg/regolancer
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name rkfg/regolancer / stars 52 / license MIT / language Go / pushed 미확인 / archived: no / description "lnd channel rebalancer written in Go"
- 아키텍처 노트: README "Why even write another rebalancer? ... I decided to fix these issues by rewriting the things I liked in Go" (lnd channel rebalancer rewrite)
- 상위 이슈: 미확인 (rate limit)

### A4. FOMC / 매크로 데이터 및 채권 계산 (FOMC / macro data & bond calculator)

#### A4-1. palewire/fed-dot-plot-scraper
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name palewire/fed-dot-plot-scraper / stars 28 / pushed 2026-12-10 / license MIT / language Python / archived: no / description 'Extracting the "dot plot" economic projections posted online by the Federal Open Market Committee'
- 아키텍처 노트: README 'Extracting the "dot plot" economic projections posted online by the Federal Open Market Committee'; 원본 https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm; 사용법: clone 후 pip install, 실행 → dotplot.csv 생성
- 상위 이슈: 미확인 (rate limit)

#### A4-2. estelleou/fomc_dot_plot
- 출처: GitHub MCP 검색
- 메타데이터: full_name estelleou/fomc_dot_plot / stars 1 / license 미확인 / language R / pushed 2022-03-16 / archived: no / description 미확인
- 아키텍처 노트: README 미확인 (R 패키지)
- 상위 이슈: 미확인 (rate limit)

#### A4-3. shreysrins/bond-calculator
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name shreysrins/bond-calculator / stars 30 / license MIT / language 미확인 / pushed 미확인 / archived: no (추정) / description 미확인
- 아키텍처 노트: README "Computes bond YTM, price, duration, or convexity." CLI
- 상위 이슈: 미확인 (rate limit)

#### A4-4. sergiocorreia/fedplot (참고 — 02c에서 확인된 dormant R 패키지)
- 출처: 02c
- 메타데이터: stars 5 / last push 2023-08-08 / language R
- 아키텍처 노트: R 패키지 (FOMC FSR 스타일 ggplot2 차트)

### A5. Astro + Chart.js / React 대시보드 OSS (Astro + Chart.js / React dashboard)

#### A5-1. kurkle/astro-chartjs-editor
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name kurkle/astro-chartjs-editor / stars 0 / license MIT / language JavaScript / pushed 미확인 / archived: no / description "Editable Chart.js samples directly in Astro Markdown."
- 아키텍처 노트: README "Editable Chart.js samples directly in Astro Markdown." npm 패키지 @kurkle/astro-chartjs-editor (Astro 설정에서 import)
- 상위 이슈: 미확인 (rate limit)

#### A5-2. rodneylab/svelte-chartjs
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name rodneylab/svelte-chartjs / stars 7 / license BSD-3-Clause / language Svelte / pushed 미확인 / archived: no / description "Svelte Charts: how quickly and easily you can add customised charts to your SvelteKit, Astro or other Svelte apps with Chart.js."
- 아키텍처 노트: README "Svelte Charts: how quickly and easily you can add customised charts to your SvelteKit, Astro or other Svelte apps with Chart.js."
- 상위 이슈: 미확인 (rate limit)

#### A5-3. christianmcld/cco-dashboard
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name christianmcld/cco-dashboard / stars 2 / license 미확인 / language Astro / pushed 미확인 / archived: no / description "CCO Dashboard — Chief Content Officer platform. Trending intelligence, competitor research, content library, ad spy. Built with Astro + Tailwind + Chart.js."
- 아키텍처 노트: 설명 기준 "Built with Astro + Tailwind + Chart.js"; README는 Astro Starter Kit 템플릿으로 확인됨
- 상위 이슈: 미확인 (rate limit)

#### A5-4. tanishkchoudhary/astro-admin-dashboard
- 출처: GitHub MCP 검색
- 메타데이터: full_name tanishkchoudhary/astro-admin-dashboard / stars 0 / license 미확인 / language 미확인 / pushed 미확인 / archived: no / description "Astro Admin Dashboard built using FastAPI, Pandas, HTML, CSS, JavaScript and Chart.js."
- 아키텍처 노트: 설명 기준 "Astro Admin Dashboard built using FastAPI, Pandas, HTML, CSS, JavaScript and Chart.js."
- 상위 이슈: 미확인 (rate limit)

#### A5-5. Hirofumi55/subscription-tracker
- 출처: GitHub MCP 검색
- 메타데이터: full_name Hirofumi55/subscription-tracker / stars 0 / license 미확인 / language Astro / pushed 미확인 / archived: no / description "サブスクリプション費用トラッカー - Astro 5 + Tailwind CSS v4 + Chart.js"
- 아키텍처 노트: 설명 기준 "Astro 5 + Tailwind CSS v4 + Chart.js"
- 상위 이슈: 미확인 (rate limit)

### A6. 폐기/아카이브 사례 (archived cases)

#### A6-1. askmike/gekko
- 출처: GitHub MCP 검색 + raw README (master/README.md)
- 메타데이터: full_name askmike/gekko / stars 10,180 / pushed 2020-02-16 / license MIT / language JavaScript / archived: yes / description "A bitcoin trading bot written in node - https://gekko.wizb.it/"
- 아키텍처 노트: README 최상단 "This repo is not maintained anymore"
- 상위 이슈: 없음 (0건)

---

## B. 미확인 (UNVERIFIED) 항목

- estelleou/fomc_dot_plot: license, README, 상위 이슈 미확인
- beancount/fava: root README 미확인
- shreysrins/bond-calculator: language, pushed_at, 상위 이슈 미확인
- redstreet/fava_investor / redstreet/fava_tax_loss_harvester / meta/rebalancer / rkfg/regolancer / palewire/fed-dot-plot-scraper / kurkle/astro-chartjs-editor / rodneylab/svelte-chartjs / christianmcld/cco-dashboard / tanishkchoudhary/astro-admin-dashboard / Hirofumi55/subscription-tracker: 상위 이슈 미확인 (GitHub search rate limit)
- redstreet/fava_investor, meta/rebalancer, rkfg/regolancer: pushed_at 미확인
- QuantConnect/Lean: 상위 이슈 목록 미확인 (총 389)
- maybe: open 이슈 0건 (수집 결과 없음 — 미확인 가능)
- openbq-org/OpenBB: 검색 메타데이터 license NOASSERTION / README License 섹션 Apache License 2.0 불일치 (README 기준 Apache-2.0)
