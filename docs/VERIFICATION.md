# TC-01 ~ TC-20 검증 매트릭스

자동 검증은 `npm test` + `check:i18n` + `check:arch` + `check:dist` + `test:e2e`로 수행.
실시간 브라우저에서만 확인 가능한 항목(TC-07 차트 데이터셋, TC-15 모바일 시트, TC-20 하이드레이션)은
스토어/빌드 산출물 단위 테스트·체크와 Playwright E2E로 대체하고, 프리뷰 서버 육안 확인을 병행했습니다.

| TC | 내용 | 검증 위치 | 결과 |
|---|---|---|---|
| TC-01 | 기본 점도표 `[34,28,18,11,6,3]` | `test/quant.test.ts` | ✅ |
| TC-02 | 783조합 합계 100, 전 비중 ≥0 정수 | `test/quant.test.ts` | ✅ |
| TC-03 | 대폭 인하 시 `longBonds≥35, shortCash≤15` | `test/quant.test.ts` | ✅ |
| TC-04 | TLT 전액보유, 볼록성 반영 `val2Y≈$9,919` | `test/quant.test.ts` (허용오차 ±$5; 계산값 $9,918) | ✅ |
| TC-05 | +250bp 극단 충격에도 평가액 양수 | `test/quant.test.ts` | ✅ |
| TC-06 | 원금 0 / 손실 0 경계값 NaN 없음 | `test/quant.test.ts` | ✅ |
| TC-07 | Custom→DotPlot 토글 시 드롭다운 닫힘, `bondSliderManual=false` 리셋, 차트 커스텀 데이터셋 제거 | `test/store.test.ts` + 컴포넌트 `custom` 데이터셋 조건부 렌더 | ✅ |
| TC-08 | JS 없는 초기 HTML에 title/OG/JSON-LD/판정/기본 비중 정적 존재 | `scripts/check-dist.mjs` (빌드 산출물 검사) | ✅ |
| TC-09 | `core/quant` UI·i18n 임포트 0, `ui` 산식·한글 하드코딩 0 | `scripts/check-arch.mjs` | ✅ |
| TC-10 | FRED `"."` 스킵, API 실패 시 `fallback_cached` | `test/macroFeed.test.ts` (Mock fetch) | ✅ |
| TC-11 | Gemini 4단 폴백(Hydrogen→3.8 Flash→3.6 Flash→3.5 Flash Lite), 일일 `quota_exceeded`는 당일 소진 등록 후 즉시 다음 모델·분당 429는 백오프 재시도, 401 시 전체 중단, 전부 실패 시 `rule_fallback` | `test/brief.test.ts` + `test/aiClients.test.ts` | ✅ |
| TC-12 | 테스트 실패 시 배포 차단, 시크릿 비노출 | `test/workflows.test.ts` (YAML 구조·순서 검사) | ✅ |
| TC-13 | en/ko 키 100% 일치, canonical/hreflang/lang | `scripts/check-i18n.mjs` + `test/i18n.test.ts` + `check-dist` | ✅ |
| TC-14 | 이중언어 브리프 스키마·길이제한, rule_fallback 양언어 생성 | `test/brief.test.ts` | ✅ |
| TC-15 | URL 시나리오 복원·클램프, 모바일 바텀시트, tabular-nums | `test/services.test.ts` + `check-dist` (bottom-sheet/tabular-nums 산출물 존재) + 프리뷰 육안 | ✅ |
| TC-16 | Track A1/A4: 현금 대안 노트(2Y 금리·예상 수익)·산식 근거 공개 SSR 포함, 소득 추정 클램프 | `test/a11ySemantics.test.ts` + `test/services.test.ts` | ✅ |
| TC-17 | Track A5/B1/B2: custom 모드 dy·shock 항상 emit + `manual`·`tax`·`all` URL 왕복 | `test/services.test.ts` | ✅ |
| TC-18 | Track B1~B4: 세금 스코프 토글, 3종 동시 비교 행(단일 판정과 일치), 시나리오 저장/복원 | `test/store.test.ts` + `test/services.test.ts` + `e2e/app.spec.ts` | ✅ |
| TC-19 | Track C2/C3: Chart.js decimation 임계 게이트 등록, 스냅샷·브리프 2파일 선쓰기 후 KV 미러 | `test/chartRegistration.test.ts` + `scripts/syncMacroAndBrief.ts` | ✅ |
| TC-20 | Track C4: 실제 브라우저 하이드레이션(예산→금액, dock, IEF 전환, 테마 유지, KO 모바일 요약) | `e2e/app.spec.ts` (Playwright chromium, `npm run test:e2e`) | ✅ |

## 실행 게이트 (전부 통과 시에만 다음 페이즈 진행)

```bash
npm run check:i18n   # en/ko 키 일치
npm run check:arch   # 4계층 경계
npm run typecheck
npm test             # TC-01~TC-15 Mock 포함 전체
npm run build
npm run check:dist   # SSR/hreflang/JSON-LD/sitemap 단언
npm run sync:dry     # 키 없이 fallback 경로 확인
npm run test:e2e     # Playwright chromium (build 후 실행, ci.yml 게이트에 포함)
```

## 부록 — 설계 결정 기록

- **C1 island 분할 스킵 근거**: 빌드 산출 기준 chart.js는 이미 별도 지연 청크(`chart.*.js` 65.39KB gzip, `useEffect` 내 동적 `import('chart.js')`)로 분리돼 있고, 초기 island는 `DotWayApp` 26.54KB gzip뿐이다. 추가 `client:visible` 분할은 SSR HTML의 no-JS 데이터 표·시나리오 카드·FAQ 콘텐츠를 상실시키므로 이득 대비 회귀가 크다.
- **상태 복원 우선순위**: URL 파라미터는 마운트 시 1회 `HYDRATE`되고, `dotway-scenario-v1`(localStorage)은 사용자가 dock의 "저장본 복원" 버튼을 누를 때만 `HYDRATE`된다. 따라서 `tax`·`all`·`manual=1`·custom `dy`/`shock`이 포함된 URL 진입 시 저장값이 URL을 덮어쓰는 충돌은 구조적으로 발생하지 않는다.
