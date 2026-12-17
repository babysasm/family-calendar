# 📅 우리 가족 달력 (Family Calendar)

가족 5명의 일정을 하나의 월별 달력에 모아 보는 웹앱입니다.

**배포 주소 → https://family-calendar-gamma-seven.vercel.app/**

---

## 1. 주제와 만든 이유

가족끼리 서로의 일정을 알아야 할 때가 자주 있습니다. 그런데 매번 물어봐야 하고,
정작 급할 때는 연락이 닿지 않아 확인할 방법이 없습니다.

그래서 **가족 전원의 일정을 하나의 월별 달력에 모아, 묻지 않아도 바로 확인할 수 있게** 만들었습니다.
가족마다 색이 달라서 누구의 일정인지 한눈에 구분됩니다.

- **사용자**: 가족 5명 (엄마 · 아빠 · 진 · 원 · 민)
- **해결하는 문제**: 서로의 일정을 확인하려면 매번 물어봐야 하는 번거로움, 연락이 안 될 때의 공백

## 2. 핵심 기능

1. **월별 달력** — 한 화면에서 가족 전원의 일정을 색으로 구분해 표시 (이전 달 · 오늘 · 다음 달 이동)
2. **일정 추가 · 수정 · 삭제** — 날짜를 누르면 그날 일정이 보이고, 거기서 바로 편집 (삭제 전 확인창)
3. **입력 검증** — 빈 제목, 40자 초과, 종료 시간이 시작보다 빠른 경우, 중복 일정을 서버와 DB 양쪽에서 거부
4. **종일 일정** — 시간 없이 하루 전체를 차지하는 일정 지원
5. **모바일 대응** — 375px 폭에서도 달력이 깨지지 않음

## 3. 기술 스택

| 영역 | 기술 |
|---|---|
| 프런트엔드 | Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 4 |
| 백엔드 | Next.js Server Actions (`app/actions.ts`) |
| 데이터베이스 | Supabase (PostgreSQL + RLS) |
| 배포 | Vercel (GitHub `main` 브랜치 push 시 자동 배포) |
| AI 도구 | Claude Code (CLAUDE.md + PostToolUse 훅) |

## 4. 실행 방법

### 준비물
- Node.js 22 이상 (개발 환경: 24.21.0)
- Supabase 계정

### 1) 내려받기와 설치

```bash
git clone https://github.com/babysasm/family-calendar.git
cd family-calendar
npm install
```

### 2) 데이터베이스 만들기

Supabase에서 새 프로젝트를 만든 뒤, **SQL Editor** 에 `supabase/schema.sql` 전체를 붙여넣고 실행합니다.
테이블(`events`), 제약 조건, RLS 정책, 권한이 한 번에 만들어집니다.

### 3) 환경변수 설정

프로젝트 폴더에 `.env.local` 파일을 만들고 아래 두 값을 넣습니다. (`.env.example` 참고)

```
NEXT_PUBLIC_SUPABASE_URL=https://<프로젝트>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

> `.env.local` 은 `.gitignore` 에 포함되어 저장소에 올라가지 않습니다.
> `service_role` / `secret` 키는 사용하지 않습니다.

### 4) 실행

```bash
npm run dev     # 개발 서버  → http://localhost:3000
npm run build   # 배포 전 빌드 검사
npm run lint    # 코드 검사
```

## 5. 폴더 구조

```
app/page.tsx                메인 페이지 (해당 월 일정 조회, 달력 배치)
app/actions.ts              Server Action: createEvent / updateEvent / deleteEvent
components/Calendar.tsx     월별 달력 격자 (7열)
components/DayPanel.tsx     선택한 날짜의 일정 목록
components/EventForm.tsx    일정 추가·수정 폼
components/MemberLegend.tsx 가족별 색 범례
lib/supabase.ts             Supabase 클라이언트 + Event 타입
lib/members.ts              가족 5명 이름과 색 정의
lib/date.ts                 날짜 계산·표시 (Asia/Seoul 기준)
supabase/schema.sql         테이블 / 제약 / RLS / 권한
CLAUDE.md                   Claude Code용 프로젝트 규칙
.claude/settings.json       PostToolUse 훅 설정
.claude/hooks/              비밀키 자동 검사 스크립트
AI_활용기록.md               AI 협업 과정 기록
```

## 6. 데이터베이스 설계

`events` 테이블 하나로 구성했습니다.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | uuid | 기본키 |
| `member` | text | 가족 이름 (엄마/아빠/진/원/민 중 하나만 허용) |
| `title` | text | 일정 제목 (1~40자, 앞뒤 공백 불가) |
| `event_date` | date | 날짜 |
| `all_day` | boolean | 종일 여부 |
| `start_time` / `end_time` | time | 시작·종료 시각 (종일이면 비어 있음) |
| `created_at` / `updated_at` | timestamptz | 생성·수정 시각 |

- **RLS(행 수준 보안)** 를 켜고 `select` / `insert` / `update` / `delete` 정책을 두었습니다.
- 길이·시간 순서·중복 여부를 **DB 제약 조건으로도** 한 번 더 막습니다.
  (Server Action 검증을 우회하더라도 잘못된 데이터가 저장되지 않습니다.)

## 7. AI 활용 기록

→ **[AI_활용기록.md](./AI_활용기록.md)** 참고

## 8. 알려진 한계

- 로그인이 없어 주소를 아는 사람은 누구나 일정을 보고 고칠 수 있습니다. 가족에게만 주소를 공유합니다.
- 가족 구성원은 `lib/members.ts` 와 `supabase/schema.sql` 양쪽을 고쳐야 변경됩니다.
- 반복 일정, 알림, 주간 보기는 다음 버전 과제로 남겨두었습니다.

