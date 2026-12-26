# 03. Deep-Dive Analysis — 인덱스

본 문서는 Phase 3의 6개 축 하위 파일을 인덱싱한다. 각 축 파일은 대상별(현재 프로젝트 + T1~T8) 1:1 대조 표를 포함한다.

| 축 | 파일 | 대상 |
|---|---|---|
| 기능 완성도 및 엣지 케이스 | [03a-기능완성도-엣지케이스.md](03a-기능완성도-엣지케이스.md) | T1 Wealthfront, T2 Portfolio Visualizer, T3 Ghostfolio, T4 FRED FEDTARMD, T5 palewire/fed-dot-plot-scraper, T6 Chart.js, T7 maybe(아카이브), T8 Gekko(아카이블) |
| UX/UI 및 인터랙션 디자인 | [03b-ux-ui-interaction.md](03b-ux-ui-interaction.md) | 동일 |
| 아키텍처 및 코드베이스 설계 | [03c-아키텍처-코드베이스설계.md](03c-아키텍처-코드베이스설계.md) | 동일 |
| 성능 및 최적화 | [03d-성능-최적화.md](03d-성능-최적화.md) | 동일 |
| 안정성, 보안 및 운영성 | [03e-안정성-보안-운영성.md](03e-안정성-보안-운영성.md) | 동일 |
| 실제 사용자 피드백 및 이탈 트리거 | [03f-실제사용자피드백과이탈.md](03f-실제사용자피드백과이탈.md) | 동일 |

## 축별 결론 요약

- **03a(기능)**: 현재 프로젝트는 점도표→6버킷 배분 + 매각 권장 단계 + 2Y/stress 시나리오에 강함. T1(Tax-loss harvesting, 현금/APY 대안, multi-account), T2(Tactical allocation 트리거, Monte Carlo, 히스토리 백테스트), T3(포트폴리오 트래킹/ROAI, 다중 데이터 소스)에 없는 핵심 기능 존재.
- **03b(UX)**: 현재 프로젝트가 a11y/반응형/draft 입력 등에 가장 많은 대응. T1 Bond Ladder 인터랙션(tool→산출→비교표)이 참고 패턴.
- **03c(아키텍처)**: Ghostfolio(Nx 모노레포 + NestJS/Prisma/Redis + Angular)와 palewire(일일 스크레이프 파이프라인)가 가장 강한 구조 참고. 현재 프로젝트는 check-arch 강제 4계층, zod 게이트로 보완.
- **03d(성능)**: Chart.js 번들 67KB gzip(정당), decimation/worker 가이드가 대용량 확장 시 즉시 적용 가능. 현재 병목은 단일 island 번들·slider 리렌더·prevWeights 이중 상태.
- **03e(안정성)**: 현재 프로젝트의 zod gate/fallback 체인/AbortController가 강점. Ghostfolio의 외부 provider 취약 패턴이 경고.
- **03f(피드백)**: "Dots are forecasts, not commitments", "ETF≠bond", "현금 대안" 프레임, Ghostfolio stock-split/provider 결함 이탈, maybe/gekko 부활 사례가 반복 이탈 트리거.

## 원천 조사 파일(참조)

- `research/02a-competitors-commercial.md` — 카테고리 1(상용 경쟁 서비스) 원본
- `research/02b-oss-repos.md` — 카테고리 2(오픈소스 저장소 20개) 원본(02b)
- `research/02c-adjacent-failures.md` — 카테고리 3·4 원본
- `research/02d-user-feedback.md` — 카테고리 기타(사용자 피드백)
- `01-as-is-baseline.md` — 현재 코드베이스 진단
- `02-discovery-and-selection.md` — 발굴·선정
