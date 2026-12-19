# [dot-way] Step 5 검수 리포트: 배포 전 최종 점검 (Pre-Flight)

- **최종 배포 판정:** No-Go (Blocker 0건이나 Major 4건 미해결 — 보완 계획·기한 미지정)
- **대상 릴리즈:** `yunyun-page/dot-way` main @ 9efc766 (2026-12-19)
- **저장 파일:** `reports/dot-way_step5_report.md`
- **요약:** (Blocker 0건, Major 4건, Minor 2건, Unverified 3건 — 최근 Sync/Deploy CI 전부 success, 시크릿 4종 존재, 빌드·테스트 통과. 다만 전 워크플로 timeout-minutes 미설정, 정각 cron `0 */6 * * *`, stale 감지·알림 부재, 롤백 런북·헬스체크 미비가 Major. KV는 선택(CF_KV_NAMESPACE_ID 미설정, 미러 비활성)으로 정상 동작.)

## 1. 빌드·CI 실행 이력 및 시크릿 키 점검 결과

| 항목 | 실행 명령 / Run ID | 결과 | 비고 (annotation·키 존재 여부만 기재, 값 금지) |
| :--- | :--- | :--- | :--- |
| Lint / Typecheck / Build | `npm run check:i18n`·`check:arch`·`typecheck`·`test`·`build`·`check:dist` (로컬) | Pass | 세 계층 체크·74 tests·13 pages 빌드 성공, `npm test` exit 0 |
| 최근 Scheduled / Deploy CI | `gh run list --limit 12`: Sync 6h ×10 (2026-12-15~19) 모두 success, Deploy ×2 success | Pass | 최근 Sync run 2026-12-19T04:01:52Z success; 실패·미해결 0건 |
| 시크릿 키 / KV 바인딩 | `gh secret list`: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN, FRED_API_KEY, GEMINI_API_KEY 존재(값 미출력) / `gh variable list`: CF_KV_NAMESPACE_ID 없음 | Pass (KV 선택) | KV 미러는 선택 사항(docs/DEPLOYMENT.md:39-40) · 미설정 상태 정상. 미사용 레거시 시크릿 PROVIDER_A_API_KEY·PROVIDER_C_API_KEY 잔존 |
| 워크플로우 참조 대조 | deploy.yml:42-43, sync-6h-data.yml:30-34 | Pass | 참조 시크릿 전부 존재, FRED_API_KEY 등록 확인(2026-12-10) — 단 docs/DEPLOYMENT.md:9,29는 ⏳ 미등록으로 기재(S5-06) |
| 스냅샷 신선도 | src/config/macroSnapshots/latest.json:2-4 `asOfDate: 2026-12-19`, `sourceStatus: live`; latestBrief.json modelUsed `gemini:3.8-flash`, updatedAt 2026-12-19T04:02:10Z | Pass | 실데이터 동작 확인 |

## 2. 발견된 배포·CI·인프라 리스크

| ID | 심각도 | 영역 | 위치 (파일:라인 또는 Run ID) | 근거 인용 | 배포 전 필수 조치 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| S5-01 | Major | cron/timeout | .github/workflows/sync-6h-data.yml:5 `cron: '0 */6 * * *'`; deploy.yml:15-54 / ci.yml:11-33 / sync-6h-data.yml:15-73 — `timeout-minutes` grep 0 matches | 정각(0분) 집중 + 전 job timeout-minutes 미지정(GitHub Actions 기본 360분, 장애 시 hang)·ci.yml:4-6 PR 전용으로 push main CI는 deploy가 중복 수행 | 오프셋 분(예 `17 */6 * * *`)·전 job `timeout-minutes` 명시 |
| S5-02 | Major | stale 감지/알림 | repo grep `stale\|알림\|Sentry` — sync 실패·데이터 정체 감지/알림 장치 0건(스냅샷 asOfDate는 표시용) | 워크플로 실패 시 GitHub 기본 알림 외 정체 감지·헬스체크 없음; UI `Updated {date}`·Cached Snapshot 배지(DotWayApp.tsx:275-276)만 존재 | 마지막 성공 시각 임계 경고·동기화 실패 알림(예: Actions 실패 알림·status 페이지) 추가 |
| S5-03 | Major | 롤백/헬스체크 | docs/DEPLOYMENT.md 전체(rollback/롤백/health 언급 0건), repo 내 /health 미존재(정적 Pages) | 롤백 런북·롤백 절차 문서 부재(이전 배포 선택·project-name 전환 절차만 산발), 헬스체크 엔드포인트 없음 | 롤백 런북 문서화(Cloudflare Pages 이전 배포 rollback·캐시 purge 절차) |
| S5-04 | Major | CI/보안 | .github/workflows/deploy.yml:40-48, sync-6h-data.yml:63-73 | Cloudflare 시크릿은 있으나 KV namespace(vars.CF_KV_NAMESPACE_ID) 미설정 — KV 기능 비활성 상태는 의도된 기본값이나 자동 백업·복구 절차 문서 없음 | 배포 전 KV 사용 여부 확정 및 백업 절차 명시 |
| S5-05 | Minor | org 이전 잔재(레거시) | `gh secret list` PROVIDER_A_API_KEY, PROVIDER_C_API_KEY (2026-12-10 등록) | 현 워크플로우·코드에서 미참조(구 AI provider 잔재) | 미사용 시크릿 삭제 |
| S5-06 | Minor | 문서 정합 | docs/DEPLOYMENT.md:9 "남은 항목은 아래 2개 키(FRED/Gemini)뿐", :29 `FRED_API_KEY ⏳ 등록 필요` vs gh secret list FRED_API_KEY 존재(2026-12-10) | 문서와 실제 시크릿 상태 불일치 | DEPLOYMENT.md 상태 갱신 |
| S5-07 | Minor | 운영 설정 잔존 | `grep staging` 0 matches, main 페이지 noindex 없음(404만 noindex follow BaseLayout.astro:36), `DEBUG`/테스트 키 잔존 0건 | 스테이징 잔존·운영 noindex 이상 없음 | 유지 |

## 3. 운영자 수동 확인 항목 (Human-in-the-Loop) 및 Step 6 인계 사항

- GitHub Environments 보호 규칙/승인 설정 여부(gh API 미조회) — 수동 확인 필요.
- Cloudflare Pages 배포 이력·직전 배포 롤백 가능 상태 대시보드 확인.
- Cloudflare 계정 API 토큰 권한(프로젝트 `dot-way` Pages Read/Write) 대시보드 확인.
- 무료 티어 쿼터 산정: KV 쓰기 4회/일(6h sync 1회당 latest/latestBrief 2키) ≪ 1,000 writes/day, FRED 호출 4회/일, Gemini 4단 체인 RPD 한도 여유 — Pass(정적 산정).
- FRED_API_KEY 등록 후 live 동작 확인(sourceStatus live, 2026-12-19) — Pass.
- Step 6 인계: CSP로 차단된 Cloudflare Insights(분석 미수집, S2-07/S4-03), 폰트 CSP 차단(S2-01), legacy Pages(`dotway`) 삭제 완료에 따른 구 URL 리다이렉트 영향.
