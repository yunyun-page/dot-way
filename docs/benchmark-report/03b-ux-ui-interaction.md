# 03b. Deep-Dive: UX/UI 및 인터랙션 디자인 — 현재 프로젝트 vs 선정 대상 1:1 대조

축 정의: 정보 구조(IA), 내비게이션, 화면 밀도 및 인지 부하 제어 / 마이크로 인터랙션, 낙관적 업데이트, 스켈레톤·스트리밍 피드백, 키보드 단축키 / 디자인 시스템(토큰·컴포넌트·다크모드) / 반응형·모바일 / 접근성(a11y).

---

## T1 Wealthfront(+Automated Bond Ladder) vs 현재 프로젝트

| UX 요소 | 현재 프로젝트 | Wealthfront | Gap/비교 |
|---|---|---|---|
| 정보 구조 | 단일 페이지 6섹션(헤더/독/히어로/메인/도트플롯/비교/FAQ), sticky topbar/dock | 다중 내비게이션(Cash/Invest/Borrow, tools), 랜딩→계정 플로우 | T1는 IA가 복잡한 enterprise 금융 UI |
| 낙관적 업데이트 | slider/draft 입력 즉시 VM 재계산, table cell 변경 시 dw-highlight 250ms 애니메이션(`theme.css` 166-167행, prefers-reduced-motion 비활성) | bond ladder duration 입력 → yield 범위 즉시 산출(산출 없을 뿐) | T1은 계산 결과 즉시 갱신 |
| 스켈레톤·스트리밍 피드백 | SSR 정적 + client:load island, 로딩 스켈레톤 없음(정적 HTML 즉시) | 대시보드 차트/데이터 로딩 스켈레톤(미확인 수치) | |
| 키보드 단축키 | 없음 | 없음 | - |
| 디자인 시스템 | CSS 변수 토큰 40+(`theme.css` :root/[data-theme], radius 18px, control-h 40px), 4폰트(Inter/Newsreader/Noto Sans KR/Noto Serif KR, BaseLayout 65-67행 Google Fonts) | 자체 디자인 시스템(시각 확인 불가) | |
| 다크모드 | 있음(`data-theme`, pre-paint, localStorage `dotway-theme`) | 미확인 | - |
| 반응형 | 4단계 breakpoint(1100/1024/900/640/400px, theme.css 249-353행), 모바일 bottom sheet(포털+focus trap+inert isolation `FloatingRateDock.tsx` 122-176행), dock summary hidden on mobile | - | 현재 프로젝트가 가장 많은 a11y 대응 |
| 접근성 | skip-link, :focus-visible 2px brand, tabIndex=-1 main, aria-live toast, role=dialog, focus trap, contrast 테스트 자동화(themeTokens.test.ts ≥3:1) | - | 현재 프로젝트 우위 |
| 도구형 인터랙션 | Bond Ladder interactive tool: ladder duration 선택(3개월~6년) → yield 범위 산출, tax-equivalent 계산(state/income/filing status), 범위 비교표 | 있음(위에서 수치 확인) | 현재 프로젝트에 유사 인터랙션(tool→산출) 부재 |
| FAQ 상호작용 | details.faq + chart-disclosure collapsible, SEO JSON-LD FAQ 4문 | FAQ/도움말 섹션 일부 | |

## T2 Portfolio Visualizer vs 현재 프로젝트

| UX 요소 | 현재 프로젝트 | Portfolio Visualizer | Gap/비교 |
|---|---|---|---|
| 정보 구조 | 단일 페이지 섹션 스택 | 좌측 Tools 메뉴 + Lazy Portfolios 목록 + 분석 유형(Backtest/Monte Carlo/Optimize/Frontier/Model) | T1과 다르게 메뉴형 IA |
| 데이터 입력 | 슬라이더/draft(숫자 입력은 draft 유지) | 포트폴리오 편집기(symbol별 allocation 입력, 검증 표시) | |
| 결과 피드백 | table/카드 즉시 갱신, vs deltas 색상(pos/neg/neu) | lazy portfolio 성과표(YTD/1Y/3Y) 즉시 표시 | |
| 반응형/모바일 | 4단계 breakpoint + 모바일 bottom sheet | responsive(페이지 fetch에서 미확인) | - |
| 접근성 | 자동화 테스트(WCAG 대비, semantics) | - | 현재 우위 |
| 키보드 단축키 | 없음 | 없음 | - |

## T3 Ghostfolio vs 현재 프로젝트

| UX 요소 | 현재 프로젝트 | Ghostfolio | Gap/비교 |
|---|---|---|---|
| 다크모드 | 있음 | 있음("Dark Mode" README) | 동등 |
| PWA | 없음 | 있음("PWA with a mobile-first design") | 현재 Gap |
| Zen Mode(집중 모드) | 없음 | 있음 | 현재 Gap |
| import/export | clipboard copy(exportService) | REST API import/export(transactions JSON) | 현재는 텍스트 복사 |
| 데이터 소스 설정 UI | 없음 | asset profile data source 선택 UI(README 환경변수 문서상) | 미확인 상세 |

## T4 FRED FEDTARMD series vs 현재 프로젝트

| UX 요소 | 현재 프로젝트 | FRED series page | Gap/비교 |
|---|---|---|---|
| 데이터 탐색 | 정적 table/차트(5년) | series page: observations 테이블(연간 4개 값), "View All" 데이터, embed/share link, graph | 현재 프로젝트가 자체 차트 보유, FRED는 원천 뷰 |
| 라이선스 표시 | footer에 소스 링크 | "License: Public Domain: Citation Requested" 표시 | 현재 프로젝트 footer 소스 링크 있음 |

## T5 palewire/fed-dot-plot-scraper vs 현재 프로젝트

| UX 요소 | 현재 프로젝트 | palewire scraper | Gap/비교 |
|---|---|---|---|
| 원천 스크레이프 | 없음 | daily GitHub Actions, uv lockfile, CSV 출력 | 현재는 FRED API 사용 |

## T6 Chart.js vs 현재 프로젝트

| UX 요소 | 현재 프로젝트 | Chart.js 공식 문서/동작 | Gap/비교 |
|---|---|---|---|
| tooltip/legend 접근성 | 자체 구현 | Chart.js 기본 tooltip/legend, decimation 영향 dataset | - |
| resize 대응 | CSS grid min-width:0 + canvas max-width(theme.css 210-212행) | Chart.js resize 이벤트 필요(수동 확인 필요) | - |
| 데이터 라벨 스케일링 | buildDotSummary/buildCompareSummary 텍스트 요약 + 데이터 테이블(details) | - | |

## T7 maybe vs 현재 프로젝트

| UX 요소 | 현재 프로젝트 | maybe(아카이브) | Gap/비교 |
|---|---|---|---|
| 가격 | 무료 | 무료 | - |
| 최신 상태 | - | archived | - |

## T8 Gekko vs 현재 프로젝트

| UX 요소 | 현재 프로젝트 | Gekko(아카이블) | Gap/비교 |
|---|---|---|---|
| UI | - | Python CLI 중심 | - |

---

## 결론(축 요약)

- 현재 프로젝트가 강점: pre-paint 테마, skip-link/focus-visible, toast aria-live, 모바일 bottom sheet focus trap+inert, reduced-motion 대응, 자동화 a11y/대비 테스트, draft 기반 숫자 입력(typing 중 값 유지).
- T1 Bond Ladder 인터랙션(파라미터→산출→비교표)이 현재 숫자 입력+즉시 갱신 패턴과 가장 유사한 "tool→result" 패턴.
- T2는 메뉴형 IA로 현재 단일 페이지 IA와 대비 대상.
- T3 PWA/Zen Mode 부재가 Gap.
- T6은 현재 Chart.js 사용에 대한 문서 기반 가이드(decimation/worker)가 참고용.
