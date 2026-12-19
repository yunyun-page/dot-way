# [dot-way] Step 3 검수 리포트: 핵심 사용자 여정·기능·외부연동

- **최종 판정:** No-Go (Go 조건 미충족 — Major 존재, Conditional Go 보완 계획·기한 미지정)
- **실행 환경:** production https://dotway.yunyun.page / main @ 9efc766 (로컬 npm test) / 뷰포트 desktop
- **저장 파일:** `reports/dot-way_step3_report.md`
- **요약:** (Blocker 0건, Major 2건, Minor 2건, Unverified 5건 — 자동화 테스트 74/74 Pass, 딥링크·쿼리 시나리오 복원·404 처리 정상, sync 스크립트 기본 dry-run 아님(--dry-run opt-in)과 E2E 자동화(Playwright) 부재. 권한 경계·Web Push·결제는 서비스 특성상 N/A.)

## 1. 실행 명령 및 결과 로그

| 명령어 | 종료 코드 | 요약 (Pass / Fail / Skip) | 비고 |
| :--- | :--- | :--- | :--- |
| `npm test` (vitest run) | 0 | Pass — 11 files / 74 tests all passed | TC-01~15 포함 Mock |
| `npx playwright test` | Skip | 도구 미설치(해당 없음) | E2E 자동화 없음 → S3-02 |
| `pytest -v` | Skip | 해당 없음(Python 아님) | |
| `npm run sync:dry` | (코드 확인) dry-run 플래그 존재 | Pass 구조 | scripts/syncMacroAndBrief.ts:20 `--dry-run` opt-in; 기본 실행 아님 주의 S3-01 |

## 2. 발견된 기능·연동 결함

| ID | 심각도 | 여정/모듈 | 위치 | 재현 절차 및 근거 인용 | 권고 조치 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| S3-01 | Major | 배치 동기화 안전성 | scripts/syncMacroAndBrief.ts:20 (`dryRun = process.argv.includes('--dry-run')`), :42 KV no-op 조건, package.json `sync` | `npm run sync` 기본 dry-run 아님 — 플래그 없이 실행 시 스냅샷 파일 쓰기(:188 dry-run 아니면 작성) + KV 쓰기(토큰 있으면) 실형; workflow sync-6h.yml:44는 의도적 실형이나 로컬 오입력 위험 | 기본 dry-run 전환 또는 --send opt-in 역전 검토(코드 수정은 운영자 판단) |
| S3-02 | Major | 테스트 커버리지 | E2E 자동화 부재(repo playwright/puppeteer 설정 0건) | 핵심 여정(공유 URL 복원·딥링크 분기) 단위 테스트(test/services.test.ts TC-15)로만 검증, 브라우저 E2E 스위트 없음 | Playwright E2E 추가 |
| S3-03 | Minor | 신선도 임계 경고 | src/ui/components/DotWayApp.tsx:275-276 (Updated {date} + FRED Live/Cached Snapshot 배지) macroFeedService.ts:158-161 asOfDate 정직성 | stale 표시·fallback_cached 구현됐으나 임계 시간(예 24h+) 초과 경고(색상/배너) 없음 | 임계 경고 추가 |
| S3-04 | Minor | SEO title 중복(기능 아님, Step4 인계) | /bond/tlt /bond/ief title == home title 동일 문자열 | fetch title 동일 "DotWay | Fed Dot Plot USD Asset Allocation & TLT Sell Calculator" 3페이지 | Step 4 S4-xx 참조 |

통과 항목(근거): 내부 링크 HEAD 200 ×3(/ ,/ko/ dup), sitemap.xml 200 12 loc, robots.txt Allow/Sitemap OK, deep link /fomc/2026-12,/ko/fomc/2026-12,/brief/2026-12-19,/ko/bond/agg 301→200 정상, /bond/xyz 404, /bond/tlt TLT aria-pressed=true, 쿼리 시나리오 `?mode=custom&r27=330&r28=390&shock=250&budget=50000&bond=IEF&loss=25&dest=sgov` 복원 Custom Sliders pressed=true·$50K pressed=true·search 정규화 clamp r27=7.625, 폼 경계 99999999 blur → clamp 10,000,000 파생값 정상(no NaN), 외부 hub https://yunyun.page 200(webfetch), 스테이징 도메인 하드코딩 0건(grep staging 0 matches).

## 3. 테스트 커버리지 공백·Unverified 및 Step 4 인계 사항

- RBAC/인증: 정적 SSG, 보호 API·로그인 없음(N/A) — 권한 우회 표면 없음.
- Web Push/이메일/웹훅/결제: 서비스 기능 없음(N/A) — 발송 안전 가드레일 검증 대상 스크립트는 sync(S3-01).
- 뒤로가기/새로고침 상태 유지: 단위 TC-15 + 쿼리 복원 실측 Pass; 브라우저 history-back 실측 Unverified.
- 버튼 연타 멱등성 실측 Unverified(클라이언트 정적, 서버 중복 생성 표면 없음).
- E2E 자동화 부재로 핵심 여정 Unverified 잔여(S3-02).
- CSP 폰트 차단(S2-01)·aria-invalid(S2-02) Step 4 헤더·폼 재확인 인계.
