# Canada Policy Funding Matcher

캐나다 연방/지역 정책자금(창업·R&D·수출·디지털전환·클린테크 등) 프로그램을 사업 프로필에
맞게 AI가 매칭해주고, 과거 성공 사례에서 추출한 패턴을 학습해 제안서 초안까지 생성하는
Next.js 앱입니다.

## 핵심 기능

1. **프로그램 매칭**: 회사 정보(업종/지역/단계/필요 자금/프로젝트 설명)를 입력하면 Claude API가
   `data/programs.json`에 정리된 IRAP, SR&ED, CanExport SME, CDAP, SIF, SDTC, Mitacs
   Accelerate, BDC 기술금융, Scale AI, 지역개발기구(RDA) 프로그램 등을 대상으로 적합도 점수와
   근거, 충족/미충족 요건을 반환합니다.
2. **성공 사례 학습 기반 제안서 생성**: 매칭된 프로그램을 선택하면, `data/success-cases.json`에
   있는 프로그램/업종별 성공 패턴(무엇이 승인 가능성을 높였는지)을 검색(RAG)해 프롬프트에
   포함시키고, 이를 바탕으로 지원자에 맞춘 제안서 초안(Markdown)을 생성합니다.

`data/success-cases.json`의 사례는 특정 실제 기업의 검증된 기밀 지원서가 아니라, 각 프로그램
유형에서 공개적으로 알려진 성공 패턴을 요약한 **예시(illustrative composite pattern)** 입니다.
실제 운영 시에는 이 파일을 검증된 자사 사례로 교체/확장하면 매칭·제안서 품질이 향상됩니다.

## 시작하기

```bash
cd apps/canada-funding-matcher
npm install
cp .env.example .env.local   # ANTHROPIC_API_KEY 입력
npm run dev
```

`http://localhost:3000` 에서 확인할 수 있습니다.

## 구조

```
app/
  page.tsx              # 메인 UI (프로필 입력 → 매칭 결과 → 제안서 초안)
  api/match/route.ts     # POST: 사업 프로필 → 프로그램 매칭 (Claude tool-use)
  api/proposal/route.ts  # POST: 프로필 + 선택 프로그램 → 제안서 초안 (RAG)
lib/
  matching.ts            # 매칭 프롬프트 구성 + Claude 호출 + 결과 파싱
  proposal.ts            # 성공 사례 검색(RAG) + 제안서 생성 프롬프트 + Claude 호출
  cases.ts               # 성공 사례 검색(프로그램/업종 기반 스코어링)
  programs.ts            # 프로그램 데이터 로더
data/
  programs.json           # 캐나다 정책자금 프로그램 정보
  success-cases.json      # 프로그램별 성공 패턴(예시)
components/
  ProfileForm.tsx
  ProgramCard.tsx
  ProposalResult.tsx
```

## 주의사항

- 프로그램 데이터(`data/programs.json`)의 지원 금액·요건은 일반적으로 알려진 정보를 바탕으로
  작성되었으며 수시로 변경될 수 있습니다. 실제 신청 전 반드시 공식 페이지(`applicationUrl`)에서
  최신 정보를 확인하세요.
- AI가 생성한 제안서 초안은 출발점(draft)이며, 사실관계·수치·법률/세무 요건은 반드시 전문가
  검토를 거쳐야 합니다.
