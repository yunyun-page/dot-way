# [dot-way] Step 2 검수 리포트: UI/UX·반응형·WCAG 2.2 접근성

- **최종 판정:** No-Go (Go/Conditional Go 조건 미충족 — Major 다수, 보완 계획·일정 미확정)
- **검수 대상:** `https://dotway.yunyun.page/` (EN) + `/ko/` + `/nonexistent-xyz`(404) / 뷰포트 실측 desktop 1207px(브라우저 뷰포트 고정으로 375~1440 재현 불가 → 모바일 폭 실측 Unverified, 정적 CSS 대조)
- **저장 파일:** `reports/dot-way_step2_report.md`
- **요약:** (Blocker 0건, Major 5건, Minor 4건, Unverified 6건 — 생산 CSP가 Google Fonts를 차단해 브랜드 웹폰트(Inter·Newsreader·Noto) 미로드, 입력 경계·포커스링 대비 3:1 미달, 에러 상태 aria-invalid/describedby 미구현. 헤딩·라벨·hreflang·단일 h1·터치 24px(데스크톱)·prefers-reduced-motion은 정합. 모바일 뷰포트 실측 불가로 overflow·safe-area는 Unverified.)

## 1. 결함 목록

| ID | 심각도 | 영역 | 위치 (파일:라인 또는 URL·셀렉터·뷰포트) | 근거 인용 | 재현 조건 / 개선 제안 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| S2-01 | Major | 콘텐츠·카피(폰트) | public/_headers:7 (CSP `style-src 'self' 'unsafe-inline'`, `font-src 'self' data:`) vs src/layouts/BaseLayout.astro:50 (fonts.googleapis.com CSS2 link) | 생산 콘솔 error: stylesheet fonts.googleapis.com… "violates CSP style-src … blocked"; font-faces 미등록(document.fonts 0건) → Inter·Newsreader·Noto Sans KR·Noto Serif KR 미로드, fallback system font 렌더(computed body font-family stack 그대로 선언) | 브랜드 타이포그래피 상실(EN/KO). CSP에 `https://fonts.googleapis.com` style-src-elem/font-src 추가 또는 웹폰트 self-host 후 CSP 유지 |
| S2-02 | Major | 폼 접근성(에러 UI) | src/ui/components 전역 grep `aria-invalid\|aria-describedby\|aria-live` = 0 matches | 입력 오류(범위 초과·비수치 등) 시 aria-invalid/aria-describedby 미구현; 오류 메시지 영역 없음(role=alert/status는 복사 완료 toast만 DotWayApp.tsx:363 role="status") | 에러 상태 aria-invalid + aria-describedby 연결 |
| S2-03 | Major | 접근성 대비(경계) | src/ui/tokens/theme.css:168 (`border: 1px solid var(--border-strong)` rgba(15,23,42,.12)) :7 --border rgba(15,23,42,.06) | 입력 기본 경계 합성 (226,227,229) vs card #FFFFFF ≈ 1.06:1 < 3:1(SC 1.4.11); 카드 vs 배경 light #FFF/#F6F8FA 1.06:1, dark #111827/#0B1220 1.06:1 — UI 컴포넌트 경계 3:1 미달 전반 | 경계 3:1 확보(border-strong alpha 상향 또는 darken) |
| S2-04 | Major | 접근성 대비(포커스) | theme.css:169 `input:focus { outline:none; border-color:var(--brand); box-shadow:0 0 0 3px color-mix(in srgb, var(--brand) 16%, transparent) }` | outline:none 단독 대체 링 16% brand 합성 (219,227,249) vs white ≈1.08:1 <3:1; border-color brand 1px는 6.7:1 유지되나 focus ring 시인성 낮음 | focus-visible 유지(theme.css:44) 우선 또는 ring alpha ≥40% |
| S2-05 | Major | 상태 UI 누락(에러/로딩) | grep skeleton\|spinner\|loading src = 0 matches; 빈 상태·오프라인/stale UI 전수 없음 | 로딩(Skeleton/Spinner)·빈 상태(Empty)·오프라인/stale 상태 UI 구현 0건(정적 단일 페이지 특성상 해당 화면 적으나 정의 없음) | 해당 상태 UI 컴포넌트 정의 여부 기획 확인 |
| S2-06 | Minor | 반응형 | src grep `safe-area\|env(` = 0 matches | 모바일 notch/safe-area-inset 미대응(뷰포트 meta width=device-width 초기-scale=1만) | padding env(safe-area-inset-*) 추가 |
| S2-07 | Minor | CSP/분석 | public/_headers:7 `script-src 'self' 'unsafe-inline'` | 생산 콘솔 error: static.cloudflareinsights.com beacon.min.js blocked → Cloudflare RUM/분석 미수집(스텝6 인계) | script-src에 cloudflareinsights 허용 또는 비활성 |
| S2-08 | Minor | 대비(아이콘) | theme.css:205 details.faq summary::after background var(--faint) #64748B | FAQ 아이콘 #64748B on #F6F8FA 4.47:1 ≥3:1 통과(경계) — 큰 텍스트/UI 경계 기준 충족, small-text 미사용이라 Minor 권고 없음(기록) | 유지 |
| S2-09 | Minor | 다크 합성 | theme.css:175 .dock-desktop background color-mix(bg 88%)+blur(12px) | dark body #0B1220 == bg 88% 합성 베이스 동일색 → 합성≈#0B1220, white text 17.9:1 정적 추정 Pass; chart 밝은 픽셀 위 worst-case 실측 못함 | 실측 권고(Unverified) |

## 2. 영역별 통과 현황

| 검수 영역 | 결과 | 비고 |
| :--- | :--- | :--- |
| 반응형 및 가로 스크롤 | Pass(Desktop 1207px scrollW==clientW, body overflow-x visible) / Unverified(모바일 375~768 실측 불가) | CSS breakpoints theme.css:225-304(400/639/640/900/1024/1100) 존재 |
| 상태 UI (로딩/빈/에러/stale) | Fail(부분) | S2-05, S2-02 |
| 콘텐츠·카피·개인정보 접근 경로 | Pass(본문) / 법무 링크 부재는 Step1 S1-01 인계 | Lorem/TODO/dummy 0건(src grep) |
| 실렌더링 WCAG 2.2 대비 (다크/반투명/그라디언트) | Unverified(실측 제한) / 정적: text pass(light muted 5.82:1 small 13px OK, faint icon 4.47:1) | S2-03/S2-04 경계·링 fail |
| 헤딩 계층 (<noscript>/sr-only 포함) | Pass | EN h1×1 순차 H1→H2→H3, /ko/ h1×1 lang=ko, 404 robots noindex follow, noscript footer-note 1 |
| 모달 포커스 트랩/복귀 & prefers-reduced-motion | N/A(모달 없음, Share Scenario/Copy toast는 dialog 아님) / Pass prefers-reduced-motion theme.css:299 | Esc/트랩 검증 대상 dialog 0건 |
| 터치 타겟 (24×24 CSS px 최소) | Pass(Desktop 30 controls 0건 under24; slider hit 24px theme.css:162, control-h 40px) / Unverified(모바일) | SC 2.5.8 |
| 폼 라벨·aria-live | Pass(label htmlFor 6건 dw-*, role=status toast DotWayApp.tsx:363) / Fail aria-invalid S2-02 | 색상 외 구분: .pos/.neu weight800+color, disabled opacity+cursor not-allowed |

## 3. 확인 불가 항목 (Unverified) 및 Step 3 인계 사항

- 모바일 뷰포트(375/667/768/1024) 실측 불가(브라우저 뷰포트 고정) → 가로 스크롤·겹침·safe-area 실측 Unverified, 정적 CSS 대조로 갈음(theme.css breakpoints).
- 다크 모드 반투명 dock(chart 위 합성 worst pixel)·그라디언트 버튼 실측 대비 Unverified — 정적 합성 추정 Pass.
- 실기기 iOS Safari 터치 타겟·모달 키보드 실측 Unverified(모달 없음).
- Share Scenario 버튼 클릭 시 dialog/피드백 변화 없음(클립보드 거부 환경) — 공유 URL 생성 동작 Step 3 URL 검증 인계.
- CSP 폰트 차단(S2-01)은 Step 4 보안 헤더 정합성 재확인 인계.
