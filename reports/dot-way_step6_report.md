# [dot-way] Step 6 검수 리포트: 오픈 직후 운영(Production) 검증

- **운영 상태 판정:** Degraded (부분 이상 - 핫픽스 필요)
- **검증 시각:** `2026-12-19 16:55 KST (07:55 UTC)`
- **대상 도메인:** `https://dotway.yunyun.page`
- **저장 파일:** `reports/dot-way_step6_report.md`
- **요약:** (Blocker 0건, Major 4건, Minor 2건, 확인 불가 3건 — 도메인·HTTPS·301·전 페이지 200 OK 정상, SSL 만료 2027-02-13. 다만 CSP가 Google Fonts와 Cloudflare Insights를 차단해 타이포/분석 수집 이상(Major), 예약 Sync 실제 간격 6.3~9.6h로 6h 정각 cron 지연(Major), 법무 링크(개인정보/약관) 미연결(Major), 구 legacy 도메인 dotway.pages.dev 000(삭제됨)에 대한 리다이렉트 없음.)

## 1. 엔드포인트 및 리다이렉트 점검 결과

| URL | 기대 결과 | 실제 HTTP 상태 / 최종 URL | 응답 시간 | 판정 |
| :--- | :--- | :--- | :--- | :--- |
| `http://dotway.yunyun.page/` | 301 → https | 301 → https://dotway.yunyun.page/ → 200 | - | Pass |
| `https://dotway.yunyun.page/` | 200 OK | 200 OK | 0.57s | Pass |
| `https://dotway.yunyun.page/ko/` | 200 OK | 200 OK | 0.55s | Pass |
| `https://dotway.yunyun.page/fomc/2026-12/` | 200 OK | 200 OK | 0.57s | Pass |
| `https://dotway.yunyun.page/ko/fomc/2026-12/` | 200 OK | 200 OK | 0.52s | Pass |
| `https://dotway.yunyun.page/bond/tlt/` | 200 OK | 200 OK | 0.51s | Pass |
| `https://dotway.yunyun.page/brief/2026-12-19/` | 200 OK | 200 OK | 0.50s | Pass |
| `https://dotway.yunyun.page/robots.txt` | 200 Allow+Sitemap | 200 OK | 1.06s | Pass |
| `https://dotway.yunyun.page/sitemap.xml` | 200 12 loc | 200 OK (12 loc, lastmod 2026-12-19) | 0.61s | Pass |
| `https://dotway.yunyun.page/favicon.svg` | 200 | 200 OK | 0.51s | Pass |
| `https://dotway.yunyun.page/` (meta robots) | noindex 없음 | noindex=False (5개 주요 페이지 전수) | - | Pass |
| `https://www.dotway.yunyun.page/` | 도메인 정규화(단일 도메인) | 응답 없음(www 미등록, SAN 단일 도메인) | - | Pass(www 미사용 정책) |
| `https://dotway.pages.dev/` (legacy) | 구 URL 301(해당 시) | 000(도메인 소멸 — legacy Pages 삭제) | - | Fail(정책 미정의 S6-04) |
| `https://dot-way.pages.dev/` | 200 | 200 OK | - | Pass |
| SSL 인증서 | 유효·체인 정상 | CN=dotway.yunyun.page, issuer Google Trust Services WE1, notAfter 2027-02-13 | - | Pass |

## 2. 발견된 운영 이상 및 결함

| ID | 심각도 | 영역 | 관측 근거 (상태코드·로그·타임스탬프) | 즉시 조치 / 롤백 권고 |
| :--- | :--- | :--- | :--- | :--- |
| S6-01 | Major | 기능/타이포(CSP) | 브라우저 콘솔 error: stylesheet `fonts.googleapis.com/css2?...` blocked (style-src 'self' 'unsafe-inline'); 본문 computed font stack은 Inter 선언이지만 웹폰트 미로드 → 시스템 폰트 폴백 | CSP에 fonts.googleapis.com·fonts.gstatic.com 허용 또는 self-host (S2-01/S4-03 동일 원인) |
| S6-02 | Major | 분석(Observability) | 콘솔 error: `static.cloudflareinsights.com/beacon.min.js/...` blocked by script-src; Cloudflare Web Analytics 수집 0건 | script-src에 cloudflareinsights 허용 또는 분석 대체 도구 구성 |
| S6-03 | Major | 스케줄 | `gh run list --workflow Sync`: 2026-12-19 04:01Z, 12-18 21:38Z, 12-18 12:03Z, 12-18 04:07Z, 12-17 21:49Z, 12-17 12:28Z, 12-17 04:49Z, 12-16 23:46Z — 실제 간격 6h23m / 9h35m / 7h55m / 6h18m / 9h21m / 7h39m, 전부 success이나 6h 주기 미준수(정각 cron 지연·지연 실행) | cron 오프셋 분(예 `17 */6 * * *`) 및 timeout-minutes 설정 (S5-01) |
| S6-04 | Major | 도메인/리다이렉트 | legacy Pages `dotway.pages.dev` DNS 000(삭제 완료, docs/DEPLOYMENT.md:6); 구 URL 유입 시 404/NXDOMAIN, 리다이렉트 정책 없음 | 구 도메인 유입 경로가 있다면 Cloudflare Redirect Rule 등록, 없다면 문서화 |
| S6-05 | Major | 법무 고지 | 생산 HTML legal links(privacy/terms/개인정보/이용약관) 0건 (S1-01/S4-01 동일) | 푸터에 개인정보처리방침·이용약관 링크 연결 |
| S6-06 | Minor | 신선도 표시 | latest.json asOfDate 2026-12-19, sourceStatus live; latestBrief updatedAt 2026-12-19T04:02:10Z (검증 07:55Z 기준 3h53m 경과) — 배지 `Updated 2026-12-19 · FRED Live` 정상 표시 | 유지(임계 경고는 S3-03) |
| S6-07 | Minor | 헤더 정합 | 생산 HSTS `max-age=15552000; includeSubDomains` vs public/_headers:6 `max-age=31536000` 불일치 | 존 HSTS와 _headers 정렬(S4-07) |

## 3. 후속 모니터링 항목 (오픈 후 24시간~1주)

- Search Console 인덱싱·404 추이(특히 legacy `dotway.pages.dev` 링크, /bond/tlt·/bond/ief·/bond/agg 제목 중복 S4-06).
- 예약 Sync 워크플로우 간격 지연 추이(정각 cron) 및 실패 알림 부재(S5-02) 모니터링.
- FRED/Gemini 일일 쿼터·모델 태그(`gemini:3.8-flash` 사용 중) 추이.
- Cloudflare Web Analytics 차단 해소 후 트래픽 수집 정상 여부(S6-02).
- 404/5xx 에러율: 검증 시점 5xx 0건, 전 페이지 200 확인(콘솔 CSP error 2건 제외 JS 예외 없음).
