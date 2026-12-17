# 아이디어: "우리 가족 달력" (Family Calendar)

> 가족 5명의 일정을 하나의 월별 달력에 모아, 서로 물어보지 않아도 바로 확인하는 웹앱

## 1. 한 줄 요약
가족 구성원을 고르고 일정을 입력하면 Supabase에 저장되고, 월별 달력에 가족별 색으로
표시되는 웹앱. 일정은 수정·삭제할 수 있다. Vercel에 배포해 가족끼리 URL로 공유한다.

## 2. 왜 이 아이디어인가
- 서로의 일정을 매번 물어봐야 하는 번거로움이 있다
- 급할 때 연락이 닿지 않으면 일정을 확인할 방법이 없다
- 가족 전체 일정을 한 화면에서 보면 겹치는 일정과 빈 시간이 바로 보인다
- 화면 1개, 테이블 1개로 "만들기 → 저장 → 배포"를 한 바퀴 돌 수 있는 크기다

## 3. 입력 → 처리 → 판단 → 출력
| 단계 | 내용 |
|---|---|
| 입력 | 가족(엄마/아빠/진/원/민 중 1명), 일정 제목(1~40자), 날짜, 종일 여부, 시작 시간, 종료 시간 |
| 처리 | 공백 제거·길이 검증 후 Supabase `events`에 insert / update / delete |
| 판단 | 제목 빈 값·40자 초과 거부, 날짜 누락 거부, 가족 5명 외의 값 거부, 종료 시간이 시작 시간보다 빠르면 거부, 종일이 아닌데 시작 시간이 없으면 거부, 같은 가족·같은 날짜·같은 시간·같은 제목의 중복 거부 |
| 출력 | 월별 달력(가족별 색 막대), 선택한 날짜의 일정 목록(시간순), 색 범례, 성공/실패 메시지 |

## 4. MVP 기능 (v1)
1. 월별 달력 화면 (이전 달 / 다음 달 / 오늘로 이동)
2. 날짜를 누르면 그날의 일정 목록이 보임
3. 일정 추가 (가족 선택, 제목, 날짜, 종일 여부, 시작·종료 시간)
4. 일정 수정
5. 일정 삭제 (삭제 전 확인)
6. 가족별 색 구분 + 색 범례
7. 모바일 대응 반응형 (375px)

## 5. 제외 (v2 이후)
로그인(Supabase Auth), 반복 일정, 알림, 장소·메모 입력, 주간·일간 보기,
일정 검색, 가족 구성원 추가·삭제 화면

## 6. 기술 스택
- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase (Postgres + RLS, `@supabase/supabase-js`)
- Vercel (GitHub 연동 자동 배포)

## 7. 가족 구성원과 색
색만으로 구분하지 않고 이름을 함께 표시한다 (색을 구분하기 어려운 사람도 볼 수 있도록).

| 가족 | 색 | 색상값 |
|---|---|---|
| 엄마 | 로즈 | `#E11D48` |
| 아빠 | 블루 | `#2563EB` |
| 진 | 그린 | `#059669` |
| 원 | 앰버 | `#D97706` |
| 민 | 바이올렛 | `#7C3AED` |

## 8. 데이터 모델
```sql
create table events (
  id         uuid primary key default gen_random_uuid(),
  member     text not null check (member in ('엄마','아빠','진','원','민')),
  title      text not null check (char_length(title) between 1 and 40),
  event_date date not null,
  all_day    boolean not null default false,
  start_time time,
  end_time   time,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```
자세한 제약 조건과 RLS 정책은 `supabase/schema.sql` 참고.

## 9. 진행 로드맵
1. 업무 정리 → 이 문서
2. Node.js / Git / Claude Code 준비
3. CLAUDE.md로 프로젝트 규칙 설계
4. Plan 모드로 기획안 승인
5. 코드 생성 + 에러 자기 수정 루프
6. 결과 확인 + 추가 지시로 개선
7. GitHub에 올리기
8. 배포 → 자동화 (push 시 Vercel 자동 배포)

## 10. 주의
이 앱은 로그인이 없어서 주소를 아는 사람은 누구나 일정을 보고 고칠 수 있다.
주소는 가족에게만 공유하고, 실명·연락처·주소 같은 개인정보는 일정 제목에 적지 않는다.
