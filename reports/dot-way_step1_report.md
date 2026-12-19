# [dot-way] Step 1 검수 리포트: 기획·요구사항·범위·거버넌스

- **최종 판정:** No-Go
- **검수 기준:** `main @ 9efc766 (2026-12-19)` / `README.md·docs/VERIFICATION.md·docs/DEPLOYMENT.md (기획서/PRD docs/prd.md 부재)`
- **저장 파일:** `reports/dot-way_step1_report.md`
- **요약:** (Blocker 1건, Major 2건, Minor 1건, Unverified 6건 — 기획서(PRD)가 저장소에 없어 AC 기준 대조와 법무·공유 계약 정합성을 원문 대조하지 못했고(S1-02), 개인정보처리방침·이용약관 페이지와 진입 경로가 구현돼 있지 않아 법무 계약 미구현 상태(S1-01 Blocker)로 No-Go 판정. org 이전(qqeew1234/dotway → yunyun-page/dot-way) 잔재와 URL/canonical 체계는 정합.)

## 1. 인수 기준(AC) 및 계약 매핑 결과

| AC ID | 요구사항 / 계약 요약 (URL·법무·쿼터 포함) | 구현 위치 (`파일:라인`) | 테스트 존재 여부 | 판정 |
| :--- | :--- | :--- | :--- | :--- |
| AC-01 | 기본 점도표 캘리브레이션 할당 | src/core/quant/allocationFormulas.ts:34 (`calcAllocation`) | 있음 test/quant.test.ts:24 | Pass |
| AC-02 | 783조합 격자 합계 100·비중 ≥0 정수 | src/core/quant/allocationFormulas.ts (grid) | 있음 test/quant.test.ts:31 | Pass |
| AC-03 | 대폭 인하 시 longBonds≥35·shortCash≤15 | src/core/quant/allocationFormulas.ts:34 | 있음 test/quant.test.ts (TC-03) | Pass |
| AC-04 | TLT 전액보유 볼록성 반영 val2Y≈$9,919 | src/core/quant/bondFormulas.ts:10 (`calcBondReturn2Y`) | 있음 test/quant.test.ts (TC-04) | Pass |
| AC-05 | +250bp 극단 충격 평가액 양수 | src/core/quant/bondFormulas.ts:14 (`calcBondReturnShock`) | 있음 test/quant.test.ts (TC-05) | Pass |
| AC-06 | 원금 0/손실 0 경계 NaN 없음 | src/services/urlStateService.ts:53-59 (NaN→default), core clamp | 있음 test/quant.test.ts (TC-06) | Pass |
| AC-07 | Custom↔DotPlot 토글·드롭다운·차트 데이터셋 조건부 렌더 | src/ui/components/DotWayApp.tsx / MacroCharts.tsx | 있음 test/store.test.ts (TC-07) | Pass |
| AC-08 | JS 없는 초기 HTML title/OG/JSON-LD/판정/비중 정적 존재 | src/layouts/BaseLayout.astro:34-67 | 있음 scripts/check-dist.mjs (TC-08) | Pass |
| AC-09 | 계층 경계(core/quant UI·i18n 임포트 0, ui 산식·한글 0) | src 4계층 | 있음 scripts/check-arch.mjs (TC-09) | Pass |
| AC-10 | FRED "." 스킵·API 실패 fallback_cached | src/services/macroFeedService.ts | 있음 test/macroFeed.test.ts:20 | Pass |
| AC-11 | Gemini 4단 폴백·일일 quota_exceeded 당일 소진·429 백오프·401 중단·전부 실패 rule_fallback | src/services/aiClients.ts, briefService.ts | 있음 test/brief.test.ts:68, aiClients.test.ts:31 | Pass |
| AC-12 | 테스트 실패 배포 차단·시크릿 비노출 | .github/workflows/deploy.yml:28-48 | 있음 test/workflows.test.ts (TC-12) | Pass |
| AC-13 | en/ko 키 100% 일치·canonical/hreflang/lang | src/i18n, BaseLayout.astro:51-54 | 있음 test/i18n.test.ts:18, scripts/check-i18n.mjs | Pass |
| AC-14 | 이중언어 브리프 스키마·길이제한·rule_fallback 양언어 | src/services/briefService.ts | 있음 test/brief.test.ts (TC-14) | Pass |
| AC-15 | URL 시나리오 복원·클램프·모바일 바텀시트·tabular-nums | src/services/urlStateService.ts:79-115 | 있음 test/services.test.ts + check-dist (TC-15) | Pass |
| AC-16 | URL·공유 계약: /fomc/{ym}·/brief/{date}·/bond/{ticker} path 분기 + ?mode/r27… 쿼리 시나리오, canonical/hreflang/x-default, en↔/ko/ 대응 | src/pages/*, src/layouts/BaseLayout.astro:21-23,51-54, src/services/urlStateService.ts:61-77 | 있음 test/i18n.test.ts:23, test/sitemap.test.ts:18-28 | Pass (단 구 URL 리다이렉트 정책은 미정의 — Unverified) |
| AC-17 | 법무·고지 계약: 개인정보처리방침·이용약관·알림 수신/철회 진입 경로 | **미구현** — 페이지 없음(src/pages), 링크 0건(grep 개인정보\|이용약관\|privacy\|terms = 0 matches), footer는 면책문구만(README.md:33) | 없음 | **Fail (Unverified 필수성)** |
| AC-18 | 플랫폼 쿼터·거버넌스 계약: 무료 플랜 쿼터(FRED/Gemini RPD·KV), org 이전 영향도 | docs/DEPLOYMENT.md:27-40 (시크릿·쿼터·KV 미러 정책), :29 FRED_API_KEY ⏳등록필요 | 부분 test/dataIntegrity.test.ts (스냅샷 스키마) | Pass (키 누락은 Step 5 인계) |

## 2. 발견된 결함 및 갭(Gap)

| ID | 심각도 | 구분 | 근거 인용 (기획서 vs 코드) | 권고 조치 |
| :--- | :--- | :--- | :--- | :--- |
| S1-01 | Blocker | 누락(법무) | 개인정보처리방침·이용약관 페이지/링크 전수 0건 — `grep -r "개인정보\|이용약관\|privacy\|terms"` repo 전체 0 matches; footer 면책("Informational & Educational Only — Not Financial Advice", README.md:33)만 존재, Web Push/알림 수신·철회 UI도 0건(grep push/subscribe/notification, workflows push 외 무관) | 개인정보처리방침·이용약관 페이지 추가와 푸터/설정 내 진입 경로 설계(필수성은 법무 검토 Unverified) |
| S1-02 | Major | 누락(기획) | 기획서/PRD `docs/prd.md` 부재 — AC 원문 대조 불가, 포함/제외 범위·Out of Scope 명시 문서 없음 | PRD 또는 AC 문서 추가 — Step 2~6 인계 기준 모호 |
| S1-03 | Major | 미정의(공유 계약) | 구 URL 리다이렉트 정책 미정의 — repo 내 redirect/301 설정 0건(astro.config.mjs redirects 없음), 기획서 부재로 기대 정책 확인 불가 | 구 URL(old-org Pages `dotway.pages.dev`, old repo 링크) 리다이렉트 정책 문서화 |
| S1-04 | Minor | 문서-코드 불일치 | docs/VERIFICATION.md:3 "npm test + check:i18n + check:arch + check:dist" 실행 게이트 vs package.json scripts 실제 5종(check:i18n/arch/typecheck/test/build/check:dist/sync:dry) 순서 상이(테스트 실패 시 배포 차단은 deploy.yml:35 보장) | 게이트 문서와 워크플로 순서 정렬 |

## 3. 확인 불가 항목 (Unverified) 및 Step 2 인계 사항

- 기획서(PRD) 원문 없음 → AC·포함/제외 범위·엣지케이스 기대 기준 원문 대조 불가(AC-17 필수성 포함). 확인에 필요한 문서: docs/prd.md 또는 AC 명세.
- 법규 적용 여부(개인정보처리방침 필수성, PIPA·쿠키) 미검토 → 법무 계약 필수성 Unverified.
- 구 URL 리다이렉트 정책(기대치) 미정의.
- 지원 환경 매트릭스 명시 문서 없음 — CSS breakpoints는 theme.css:225-304(400/639/640/900/1024/1100px, prefers-reduced-motion:299)로 실측 필요.
- 브라우저 매트릭스(Chrome/Safari/Firefox/Edge/iOS/Android) 선언 없음 → Step 2 뷰포트 실측으로 갈음 필요.
- FRED_API_KEY 미등록(docs/DEPLOYMENT.md:29 ⏳ 등록 필요) → fallback_cached 경로 동작은 TC-10 Mock 검증됐으나 실환경 키 유무 영향은 Step 5 인계.
- GitHub org 이전(qqeew1234/dotway → yunyun-page/dot-way, 2026-12-15) 잔재: repo 내 old-org 참조 0건(전수 grep qqeew1234 = 0 matches), workflows·README·docs 일치(bd70e83) — Pass. 단 old repo·legacy Pages 삭제 후 구 링크 영향도 문서(리다이렉트)는 위 S1-03.
- 권한 경계(비로그인/일반/관리자): 서비스에 인증 기능 없음(N/A) — 보호 API·관리자 기능 존재 여부 Step 3에서 재확인.
