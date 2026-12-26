# 02a. Direct Commercial Competitors — 수집 결과 원본 보고서

수집 기준일: 2026-12-26. 전체 URL fetch 시도 결과를 원문 그대로 기록. 미확인(markdown) 항목은 fetch 실패·JS 전용·차단 등으로 기록.

---

## 0. 수집 대상 URL 목록과 상태

| # | URL | 상태 | 비고 |
|---|---|---|---|
| 1 | https://www.portfoliovisualizer.com/ | 확인됨 | SRL Global 소유, 정적 사이트 |
| 2 | https://www.wealthfront.com/ | 확인됨 | Cash APY, Bond Ladder, Direct Indexing waitlist 확인 |
| 3 | https://www.betterment.com/ | 확인됨 | Homepage fetch 성공 |
| 4 | https://www.schwab.com/intelligent-portfolios | 차단됨 | Softban 오류 (SWAF-18 …) |
| 5 | https://www.fidelity.com/ | 차단됨 | International Usage Agreement (미국 외 방문자 차단) |
| 6 | https://home.treasury.gov/ | 부분 확인됨 | Homepage 로드 성공, 파생 데이터를 JS 링크로만 확인됨 |
| 7 | https://fred.stlouisfed.org/series/FEDTARMD | 확인됨(기존 검증) | median 2026:4.1, 2027:4.6, 2028:4.1, 2029:3.6, license Public Domain |
| 8 | https://www.cmegroup.com/markets/interest-rates/cme-fedwatch-tool.html | 미확인 | 두 번 모두 timeout |
| 9 | https://www.investing.com/central-banks/fed-rate-monitor | 확인됨 | CME Fed Fund futures 기반 확률 도구 확인 |
| 10 | https://www.naver.com | 부분 확인됨 | 검색 UI만 반환, FOMC 페이지 미확인 |
| 11 | GitHub 검색 (portfolio allocation / dot plot / FOMC / efficient frontier / Black-Litterman / risk parity) | 확인됨 | 결과 기록 |

---

## 1. Product별 상세 원본 관찰

### 1.1 Portfolio Visualizer (www.portfoliovisualizer.com/)

- **소유/귀책**: Footer에 "© 2026 SRL Global" 표기 → SRL Global 소유. 미등록: "not registered with the SEC, FINRA, FCA, ESMA, or any other regulator" (educational/illustrative only).
- **노출 수치**: "5.1 Million annual visits", "100+ countries", "30 global markets", "187,650 securities".
- **Tools 메뉴(구체)**: Portfolio Analysis, Backtest Asset Class Allocation, Backtest Portfolio, Manager Performance Analysis, Portfolio Simulation, Monte Carlo Simulation, Financial Goals, Optimization, Efficient Frontier, Portfolio Optimization, Black-Litterman Model, Rolling Optimization, Asset Analytics, Fund Screener, Fund Performance, Asset Correlations, Factor Analysis, Factor Regression, Factor Performance Attribution, Risk Factor Allocation, Fund and ETF Factor Regressions, Factor Performance Attribution, Tactical Allocation, Tactical Allocation Models.
- **Tactical Allocation Models 명세(페이지 텍스트)**: "moving averages, momentum, market valuation, volatility targeting, or risk management strategies".
- **구조**: 정적 사이트 기반(React/Next 계열 프론트) + Legacy 서브도메인 존재. Sign Up / Log In 진입 존재. Pricing 페이지 존재(내용 미확인). "Open Market Dashboard", "Top 5 Lazy Portfolios", "Most Popular Analysis Tools" 섹션 확인.
- **강점**: 대형 자산군(187,650 securities) + 전통 최적화/시뮬레이션 도구 집합. 시각적 비교 기능(포트폴리오 모델 비교, lazy portfolios).
- **약점**: 투자성 보장 없음(주의 문구), 회원 없이도 가독성 높은 툴 체인, 특정 도구(Black-Litterman 등)에 가격/접근 정책 미확인.
- **타겟 사용자**: 자기 자신의 포트폴리오/전략을 직접 설계·검증하는 반도형 투자자. 계산기형(dot plot 판정)과 유사한 "가이드/시뮬레이션 중심" 사용.

### 1.2 Wealthfront (www.wealthfront.com/)

- **현금/APY**: "Earn up to 4.70% APY", "3.80% Base Annual Percentage Yield (APY) as of 12/11/2026 ... subject to change", "APY Boost is up to a $150,000 balance". FAQ: "APY Boost is up to a $150,000 balance".
- **수수료**: "Zero account fees". "Free 24/7 instant withdrawals". "Up to $8M in FDIC insurance eligibility through program banks".
- **규모**: "1.5M+ Funded clients", "$100B+ In total platform assets", "14+ years".
- **핵심 상품(탐색 메뉴)**: Cash, Invest, Borrow, Learn. 상품 카드: "The Wealthfront Portfolio" (build/manage, globally diversified index investing, "Customize to your goals and risk level", annualized 9.16% since inception(1y 7.14%, 5y 8.38%, 10y 10.25% as of 12/22/2026)), "Build your own" (Brokerage Account, "Invest with just $1 and no fees"), "Long/Short Direct Indexing" (waitlist), "Bond Ladder" (/automated-bond-ladder).
- **Bond Ladder 상세**: US Treasuries로 만든 12개월 래더 범위 "4.15% - 4.61%" (0.15% advisory fee 반영). "No advisory fee for 3 months on your first Bond Ladder. [Terms apply]". Treasury은 state/local income tax 면제. 래더 구성: "Choose how long you want to invest (from three months to six years)", "we’ll show you your estimated average yield. We’ll compare hundreds of Treasuries to prioritize high coupon payments and liquidity". 인출 옵션: "automatically withdraw monthly interest and principal, set a target withdrawal date, or keep reinvesting into new Treasuries".
- **타겟 사용자**: 현금/APY 수익과 리스크 중립형 매사장 선택자, 배선(bond ladder) 수익자, 고수익률/세금 혜택 우선 사용자.

### 1.3 Betterment (www.betterment.com/)

- **현금/APY**: Nav "New customer offer: 4.45% APY". Cash Reserve: base APY 3.75% as of 12/14/2026 + 0.70% boost ("APY Boost") on balances up to $1M for new clients with qualifying deposit; "$10 min deposit for base APY". Disclosure: base APY 3.75% as of 12/14/2026, plus 0.70% boost on balances up to $1M for new clients with a qualifying deposit.
- **수수료 구조**: "Betterment primarily earns revenue through management fees (AUM-based or flat monthly fees), compensation from program banks on cash, securities lending activities, and payment for order flow." (legal/fee-disclosure 링크 확인).
- **보호**: "Betterment is a registered investment adviser" (fiduciary), "SIPC protection for securities up to $500K". Cash Reserve: "No fees or minimums. FDIC insured up to $8M (joint). Unlimited withdrawals. Variable APY." Checking via nbkc bank, Member FDIC.
- **규모**: "Trusted by 1M+ customers", "$70B+ Assets under management", "4.8 rating from 78.1K reviews on the Apple App Store", "Best Overall Robo Advisor 2025 — WSJ | Buy Side" award badge.
- **상품 카드**: Automated investing ("Build long-term wealth", we handle trading/rebalancing/tax), Self-directed investing (pick your own), Custom portfolios (new: "Pick your own stocks and ETFs. We automate the rest for you." — slider UI로 자산 선택, "76.9% stocks, 18.3% bonds, 4.8% alternatives" 예시), Cash (High-yield cash 4.45% APY / Cash Reserve), Checking, Retirement (IRAs, solo 401(k), SEP).
- **강점**: 자유 배분 + 자동 리밸런싱 + 배당 재투자 + 세금 관리를 결합한 "Custom portfolios" 개념이 dot-way의 "자산 선택 후 산식/시뮬레이션"과 가장 겨당. Fiduciary + SIPC.
- **약점**: AUM 기반/월간 flat 수수료 등 복잡한 수수료 모델(가격 정책 미확인), 세계적 대상.
- **타겟 사용자**: 목표 기반 자동 운용자, 자기 자산을 골라 시뮬레이션하는 사용자.

### 1.4 Schwab — https://www.schwab.com/intelligent-portfolios

- **차단**: webfetch 시 "We're sorry, but we were unable to authorize your request... call us at 800-433-9196 ... reference number SWAF-18.fda2317..." Softban.
- **미확인**: Intelligent Portfolios 페이지 내용, 수수료, 기능 전부 미확인.
- 참고: 프로젝트 지도상 Schwab는 "브랜드 마크: 단일 DotWay 마크" 등과 별개로, 경쟁 서비스 조사에서 기술 조사 대상으로 지정됨.

### 1.5 Fidelity — https://www.fidelity.com/

- **차단**: "International Usage Agreement" — 미국 외 방문자는 "I Accept" 전에 거부. 내용 미확인.
- **미확인**: bond ladder / fixed income tools, 수수료, 기능 전부 미확인.

### 1.6 U.S. Treasury (https://home.treasury.gov/) — 부분 확인

- Homepage은 로드되었으나, "Daily Treasury Par Yield Curve Rates" 등 파생 데이터 진입은 JS 링크로만 확인("View This Data" 링크가 TextView 형태로 존재).
- Homepage에 정적 텍스트로 노출된 최근 파인 데이터(날짜 03/27/2026 기준): 1 Mo 3.74 / 1.5 Mo 3.73 / 2 Mo 3.72 / 3 Mo 3.73 / 4 Mo 3.72 / 6 Mo 3.75 / 1 Yr 3.77 / 2 Yr 3.88 / 3 Yr 3.94 / 5 Yr 4.06 / 7 Yr 4.25 / 10 Yr 4.44 / 20 Yr 4.99 / 30 Yr 4.98 (퍼센트).
- 메뉴 항목 확인: "Daily Treasury Par Yield Curve Rates", "Daily Treasury Par Real Yield Curve Rates", "Daily Treasury Bill Rates", "Daily Treasury Long-Term Rates", "Extrapolation Factors".

### 1.7 Investing.com — Fed Rate Monitor Tool (https://www.investing.com/central-banks/fed-rate-monitor)

- **메커니즘**: "Our Fed rate monitor calculator is based on CME Group 30-Day Fed Fund futures prices, which tend to signal the markets' expectations regarding the possibility of changes to US interest rates based on Fed monetary policy. The tool allows users to calculate the likelihood of an upcoming Fed rate hike or cut."
- **입력/출력**: FOMC 결정 일정(Future Price, Target Rate 구간, 향후 확률 Current/Previous Day/Previous Week Probability%). 예: "Jan 27, 2027 ... Future Price: 95.830, Target Rate 4.00-4.25 → 11.8%, 4.25-4.50 → 88.2%".
- **알림 기능**: "Create Alert", Frequency(Once/Recurring), "Send me a reminder 15 minutes before / 30 minutes before / 60 minutes before", Delivery Method(Website popup / Mobile App). Sign in 필요.
- **중앙은행 목록**: FED, ECB, BOE, SNB, RBA, BOC, RBNZ, BOJ, CBR, RBI, PBOC, BCB 등, 각 중앙은행별 다음 회의일.
- **기타 관측**: "US 10Y 5.032%, U.S. 30Y 5.436%, U.S. 2Y 4.858%, U.S. 5Y 4.866%, 3M 4.444%" 등 부동산 지표 패널. Disclaimer: "data ... is not necessarily real-time nor accurate ... may differ from the actual price ... indicative not appropriate for trading purposes."
- **타겟 사용자**: FOMC 회의 전마다 시장 기대치(투기 가능성)를 보고 의사결정 리스크를 평가하는 중개자.

### 1.8 Naver (https://www.naver.com) / 한국 금융 포털

- **미확인**: naver.com homepage fetch 결과 검색 UI("검색", "AI 검색", 마켓/증권/마켓지표 메뉴)만 반환. FOMC 전용 페이지 콘텐츠 미확인.
- finance.naver.com fetch: 국내 금융 홈 메뉴/공지 일부만 확인, FOMC 페이지 미확인.

### 1.9 GitHub 검색 결과 (portfolio allocation / dot plot / FOMC / 효율프론트 / Black-Litterman / risk parity)

- `"portfolio allocation"` 검색: total 110,855 → 결과 대부분 noise(awesome-* 목록 등). 의미 있는 투명 OSS 없음.
- `"dot plot"` 검색: total 106,368 → noise. `"in:readme FOMC dot plot"`: total 247 → 결과: latour-ai/skills(76★), dimssrmdn01/market-pulse(14★), chirindaopensource/multi_agent_system_architecture_for_federal_funds_target_rate_prediction(12★), adlerviton/BNY_Crew_FOMC_Simulator(5★) 등 AI 에이전트/시뮬레이터 성격. dot-plot 판정 서비스 성격의 OSS 없음.
- `"fomc"`: total 9,206 → 전부 noise(awesome-public-datasets, claude-trading-skills, awesome-systematic-trading 등).
- `"efficient frontier"` 검색: total 11,619 → 의미 있는 결과:
  - PyPortfolio/PyPortfolioOpt (6,265★, Jupyter/Python): "Financial portfolio optimization in python, including classical efficient frontier, Black-Litterman, Hierarchical Risk Parity".
  - JerBouma/FinanceToolkit (5,682★): "1,400+ metrics ... Includes a MCP server".
  - dcajasn/Riskfolio-Lib (4,708★): "Portfolio Optimization in Python".
  - skfolio/skfolio (2,820★): "Python library for portfolio optimization and risk models, built on scikit-learn".
  - cvxgrp/cvxportfolio (1,345★): "Portfolio optimization and back-testing."
  - jankrepl/deepdow (1,207★): "Portfolio optimization with deep learning."
- `"black-litterman"`: total 900 → PyPortfolio/PyPortfolioOpt, jrothschild33/Black-Litterman-Model(156★), omartinsky/BlackLitterman(42★), dcelisgarza/PortfolioOptimisers.jl(35★, "Over 50 risk measures (CVaR, EVaR, RLVaR, drawdown, OWA), hierarchical risk parity, HERC, ... four Black-Litterman variants"), youngandbin/LLM-BLM(44★), BATCHsURE/Pension_Portfolio_Optimization_Black_Litterman_and_Optimal_Execution(37★).
- `"risk parity"`: total 7,616 → PyPortfolio/PyPortfolioOpt, stefan-jansen/machine-learning-for-trading(22,729★), paperswithbacktest/awesome-systematic-trading, skfolio/skfolio, fasiondog/hikyuu(3,889★), etc.
- `"portfolio optimization" language:python stars:>1000`: shashankvemuri/Finance(4,450★), skfolio/skfolio, cvxgrp/cvxportfolio, jankrepl/deepdow.

---

## 2. 제품별 요약 (name / URL / mechanism / pricing / strengths / weaknesses / target user)

| # | Name | URL | Mechanism (inputs→outputs) | Pricing | Strengths | Weaknesses | Target user |
|---|---|---|---|---|---|---|---|
| 1 | Portfolio Visualizer | https://www.portfoliovisualizer.com/ | Inputs: symbols/asset class/weights/goals; Outputs: portfolio backtest, Monte Carlo, Efficient Frontier, Black-Litterman, Tactical Allocation Models (MA/momentum/valuation/vol targeting), 187,650 securities. Not registered with any regulator. | Pricing page 존재, 가격 정책 미확인 | 대괄호 툴 체인, 대규모 데이터, 5.1M annual visits | 투자성 보장 없음, 특정 도구 가격/접근 정책 미확인 | 반도형 자기설계 투자자 |
| 2 | Wealthfront | https://www.wealthfront.com/ | Cash 3.80% base APY(≤4.70% boost), zero account fees; Bond Ladder(US Treasuries 래더, duration 3mo~6yr, 0.15% advisory fee, Treasury state tax exemption, 인출 옵션); Long/Short Direct Indexing(waitlist); Classic Portfolio + Build-your-own brokerage. | Zero account fees; cash APY 3.80% base + boost(≤$150k); Bond Ladder 0.15% advisory fee (첫 3개월 무료). | 현금/APY, Treasury 래더, direct indexing 대비, 앱, 1.5M+ clients/$100B+ | Direct Indexing은 waitlist | 현금·래더·인덱스 혼합 수익자 |
| 3 | Betterment | https://www.betterment.com/ | Automated investing(전역 분산, 리밸런싱/세금 관리 자동), Self-directed, Custom portfolios(자산 선택 후 자동 재투자·배당 재투자·세금 관리), Cash Reserve(3.75% base + 0.70% boost≤$1M, no fees/minimums), Checking. Fiduciary, SIPC $500K. | Revenue: management fees (AUM-based or flat monthly), bank compensation, payment for order flow. Cash: base 3.75% + 0.70% boost. | Custom portfolios(자유 배분+자동화 결합), fiduciary, SIPC, 1M+ clients/$70B+, 앱 평점 4.8 | 복잡한 수수료 모델(정책 미확인) | 목표 기반 자동 운용자 + 자유 배분 사용자 |
| 4 | Schwab Intelligent Portfolios | https://www.schwab.com/intelligent-portfolios | 미확인(페이지 차단) | 미확인 | 미확인 | 미확인(차단됨) | 미확인 |
| 5 | Fidelity | https://www.fidelity.com/ | 미확인(International Usage Agreement로 차단) | 미확인 | 미확인 | 미확인(차단됨) | 미확인 |

추가 데이터 소스:
- FRED FEDTARMD: verified — median 2026:4.1, 2027:4.6, 2028:4.1, 2029:3.6, license Public Domain.
- Treasury: Homepage 확인, 파생 데이터는 JS 전용(미확인), Homepage 정적 파인 관측치 기록(위 1.6 참조).
- CME FedWatch: 미확인(timeout).
- Investing.com Fed Rate Monitor: 확인 — CME 30-Day Fed Fund futures 기반 투기 가능성 확률, FOMC 일정별 알림(15/30/60분 전, website popup/mobile app).

---

## 3. Top-5 Direct Competitors (architecture/UX/performance lens)

1. **Portfolio Visualizer** (www.portfoliovisualizer.com/)
   - 이유: dot-way가 제공하는 "FOMC 점도 → ETF 배분 산식 + 2Y 수익·스트레스 시뮬레이션"의 가장 가까운 공개형 대안. Backtest Asset Class Allocation, Monte Carlo, Efficient Frontier, Black-Litterman, Tactical Allocation Models(MA/momentum/valuation/vol targeting) 등 계산형 툴 체인을 갖추고 187,650 securities로 대규모 데이터. Architecture: 정적 SPA 중심, 회원/유료 게이트 존재 여부는 Pricing 미확인. UX: lazy portfolio 비교, 모델 비교 UI. Performance: 대형 데이터 + 무료 시각화.
2. **Wealthfront**
   - 이유: dot-way의 "현금/APY + 매사장 선택 + 리스크 중립" 축과 가장 겨당. Cash APY(3.80% base, ≤4.70% APY boost), Bond Ladder(Treasury 래더, state tax exemption, 0.15% advisory fee), Direct Indexing(waitlist)을 보유. Architecture: full-service robo + 자산 선택 UI, 앱 중심. UX: 앱/계정 기반. 대비: 단순 시뮬레이션 중심의 dot-way에 비해 "수익형" 기능이 강함.
3. **Betterment**
   - 이유: "자산 선택(Custom portfolios)+자동화(리밸런싱/배당 재투자/세금 관리)"라는 dot-way의 "자산 선택 후 산식/시뮬레이션" 개념과 가장 구조적으로 겨당. Fiduciary, SIPC, Custom portfolios UI(자산 슬라이더 + 비중) 확인. Pricing: AUM/월간 flat 혼재 + 금융사 수익 모델.
4. **Schwab Intelligent Portfolios** (https://www.schwab.com/intelligent-portfolios)
   - 이유: 빅 3대 자산관리사 중 하나로 dot-way 대상 후보. 단, fetch가 차단되어 콘텐츠/수수료 미확인 → "미확인"으로 표기하며, Architecture/UX 근거 없음.
5. **Fidelity**
   - 이유: 빅 3대 중 하나. bond ladder/fixed income tools 명시 요청이나 미확인(International Usage Agreement 차단). "미확인" 처리.

비고: GitHub 투명 OSS에서도 경쟁 서비스 성격의 직접 대안은 확인되지 않았다(PyPortfolio/PyPortfolioOpt 등 최적화 라이브러리 수준). FRED FEDTARMD와 Treasury 파인 데이터는 데이터 소스로는 verified/partial 확인.

---

## 4. 기타 관측 (dot-way와의 연관성)

- dot-way의 핵심 데이터 소스: FOMC dot plot medians(FRED FEDTARMD verified: 2026:4.1, 2027:4.6, 2028:4.1, 2029:3.6), 미국 Treasury 파인 yield curve(Treasury, partial), 경쟁사 대시보드(Investing.com Fed Rate Monitor, CME 기반).
- 유사 기능을 가진 상품: 현금/APY 수익(Wealthfront 3.80%/≤4.70% APY, Betterment 3.75%+0.70% boost), Treasury 래더 수익(Wealthfront Bond Ladder, yields 4.15%–4.61% after 0.15% advisory fee), 직접 인덱스(Tax-loss harvesting)(Wealthfront Long/Short Direct Indexing, waitlist), 자유 배분+자동화(Betterment Custom portfolios).
- 없어진 기능(미확인/미검색): dot-way의 "TLT/IEF/AGG 매각 → SGOV 전환 판정", "2Y return & stress simulation"을 가진 직접 경쟁 제품은 현재 확인 안 됨.
