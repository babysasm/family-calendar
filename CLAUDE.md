# 우리 가족 달력 (Family Calendar)

## 프로젝트 개요
가족 5명의 일정을 하나의 월별 달력에 모아 보여주는 웹앱.
가족을 고르고 일정을 입력하면 Supabase에 저장되고, 달력에 가족별 색으로 표시된다.
일정은 수정·삭제할 수 있다. GitHub에 push하면 Vercel이 자동으로 재배포한다.

## 입력 → 처리 → 판단 → 출력
| 단계 | 내용 |
|---|---|
| 입력 | 가족(엄마/아빠/진/원/민), 제목(1~40자), 날짜, 종일 여부, 시작 시간, 종료 시간 |
| 처리 | 공백 제거(trim), 검증 후 `events`에 insert / update / delete |
| 판단 | 아래 "검증 규칙" 참고 |
| 출력 | 월별 달력(가족별 색), 날짜별 일정 목록(시간순), 색 범례, 성공/실패 메시지 |

## 검증 규칙 (서버와 DB 양쪽에서 검증)
1. 제목은 trim 후 1~40자. 비었거나 초과하면 거부.
2. 날짜(`event_date`)는 필수.
3. `member`는 반드시 엄마·아빠·진·원·민 중 하나.
4. `all_day = false`이면 `start_time` 필수.
5. `all_day = true`이면 `start_time`과 `end_time`은 모두 비어 있어야 한다.
6. `end_time`이 있으면 `start_time`보다 뒤여야 한다.
7. 같은 `member`·`event_date`·`start_time`·`title`의 일정이 이미 있으면 중복으로 보고 거부.

## 기술 스택
- Next.js (App Router) + React + TypeScript (strict)
- Tailwind CSS
- Supabase (Postgres + RLS), `@supabase/supabase-js`
- Vercel (GitHub 연동 자동 배포)
- ESLint + eslint-config-next

## MVP 범위
**포함:** 월별 달력(이전·다음 달 이동), 날짜 선택 시 일정 목록, 일정 추가·수정·삭제,
가족별 색 구분과 범례, 모바일 반응형(375px)

**제외 (v2 이후):** 로그인, 반복 일정, 알림, 장소·메모, 주간·일간 보기, 검색,
가족 구성원 관리 화면

## 실행 명령어
| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 (http://localhost:3000) |
| `npm run build` | 프로덕션 빌드 (배포 전 반드시 통과) |
| `npm run start` | 빌드 결과 실행 |
| `npm run lint` | ESLint 검사 |

## 환경변수
`.env.local` (git 커밋 금지) 및 Vercel Environment Variables에 같은 이름으로 등록한다.

```
NEXT_PUBLIC_SUPABASE_URL=             # Supabase 프로젝트 홈의 Project URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY= # Project Settings > API Keys > Publishable key
```

코드에서는 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`를 먼저 읽고, 없으면
`NEXT_PUBLIC_SUPABASE_ANON_KEY`(legacy)를 사용한다.
값이 없으면 `null`을 반환해 화면에 설정 안내 문구를 띄운다.

## 작업 규칙
1. 새 작업은 **Plan 모드**로 계획을 먼저 제시하고, 사용자 승인 후 구현한다.
2. 한 번에 한 기능만 변경한다.
3. 에러는 로그를 읽고 수정·재실행을 반복하되, **3회 연속 실패하면 상황을 요약해 사용자에게 보고**한다.
4. 요구하지 않은 기능과 라이브러리를 추가하지 않는다 (MVP 범위 유지).
5. DB 스키마 변경은 `supabase/schema.sql`에 반영하고 이유를 설명한다.
6. 사용자 입력은 Server Action과 DB 제약 양쪽에서 검증한다.
7. 커밋·푸시·배포는 사용자가 요청할 때만 한다.
8. **보안을 끄는 방식의 해결책을 제안하지 않는다.** 인증서 검사 비활성화, RLS 끄기 등은
   금지하고 안전한 대안을 찾는다.
9. 사용자는 프로그래밍 초보자다. 설명은 쉬운 한국어로 하고, 사용자가 직접 해야 하는 일은
   "내가 직접 할 일"로 따로 모아 순서대로 알려준다.

## 보안 규칙
- `service_role` / `secret` 키는 클라이언트 코드와 저장소 어디에도 넣지 않는다.
- `.env.local`은 `.gitignore`에 포함되어야 하며 커밋하지 않는다.
- `events`는 RLS를 켜고 `select`·`insert`·`update`·`delete` 정책을 둔다
  (이 앱은 로그인이 없어 네 가지 모두 허용하지만, RLS 자체는 반드시 켠 상태를 유지한다).

## 코딩 컨벤션
- TypeScript strict
- 함수형 컴포넌트, 파일당 컴포넌트 하나
- **UI 문구는 한국어, 코드와 변수명은 영어**
- 날짜·시간은 Asia/Seoul 기준으로 표시
- 가족 이름과 색은 `lib/members.ts` 한 곳에서만 정의하고, 다른 파일은 여기서 가져다 쓴다
- 색만으로 가족을 구분하지 않고 이름 텍스트를 함께 표시한다

## 폴더 구조
```
app/page.tsx                메인 페이지 (해당 월 일정 조회, 달력 배치)
app/actions.ts              Server Action: createEvent / updateEvent / deleteEvent
app/layout.tsx              루트 레이아웃 (lang=ko)
app/globals.css             Tailwind 전역 스타일
components/Calendar.tsx     월별 달력 격자 (7열), 날짜 선택
components/DayPanel.tsx     선택한 날짜의 일정 목록 + 추가 버튼
components/EventForm.tsx    일정 추가·수정 폼 (클라이언트)
components/MemberLegend.tsx 가족별 색 범례
lib/supabase.ts             Supabase 클라이언트 + Event 타입
lib/members.ts              가족 5명 이름과 색 정의
lib/date.ts                 날짜 계산·표시 (Asia/Seoul 기준)
supabase/schema.sql         테이블 / 제약 / RLS 정책
.env.local                  실제 환경변수 (커밋 금지)
.env.example                환경변수 이름 예시
```

## 완료 기준 (Definition of Done)
- [ ] `npm run build` 성공, 린트 오류 없음
- [ ] 달력에서 이전 달·다음 달 이동이 동작
- [ ] 일정 추가 후 달력과 목록에 즉시 반영
- [ ] 일정 수정·삭제가 동작하고 화면에 반영
- [ ] 빈 제목, 40자 초과, 종료 시간이 시작보다 빠른 경우 오류 메시지 표시
- [ ] 가족 5명이 서로 다른 색으로 구분되고 범례가 보임
- [ ] 모바일 폭(375px)에서 달력이 깨지지 않음
- [ ] 비밀키가 저장소에 없음
- [ ] Vercel 배포 URL에서 추가·수정·삭제가 동작
- [ ] `main` 브랜치 push 시 자동 재배포 확인
