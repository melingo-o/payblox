# Payblox MVP Starter

**MVP 문장(잠금):**
> 고객의 매출이 잡히고 D+3 VAN망(기본 결제)으로 정산되며, 사용자가 **즉시정산**을 누르면 PG망으로 처리된다. 매출의 일정 비율은 **크레딧**으로 적립되고, 이 크레딧으로 **부가 서비스**를 사용할 수 있다.

## 구성
- backend (Node.js/Express 예시)
- api/openapi.yaml (핵심 엔드포인트 명세)
- db/schema.sql (원장/크레딧/웹훅/대사 테이블)
- ops/ci.yml (GitHub Actions CI 스켈레톤)
- ops/recon_skeleton.js (대사 배치 스켈레톤)

## 로컬 실행
```bash
cd backend
cp .env.example .env.development  # 값 채우기
npm i
npm run dev
# /health 가 200 인지 확인
```

## 흐름 개요
1) 기본 결제: D+3 VAN 정산 (원장에 SALE/FEE 기록)
2) 즉시정산: 버튼 클릭 → PG 호스티드 결제/조기정산 API → 웹훅 수신
3) 웹훅 수신: 서명 검증 + 멱등성 → money_ledger 기록 → credit 적립
4) 크레딧 사용: 부가 서비스 결제/차감 → credit_ledger 음수 delta
5) 대사: PG/VAN 리포트 vs 내부 원장 자동 비교, 이슈 생성/알림

## DoD (Definition of Done)
- /health 200
- 결제→웹훅→원장→크레딧까지 원자적 반영
- 멱등성: 중복 이벤트 무해
- 대사 미일치 자동 이슈화
- CI 녹색 (lint/test/build)
