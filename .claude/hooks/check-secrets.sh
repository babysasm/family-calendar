#!/usr/bin/env bash
# ---------------------------------------------------------------
# 비밀키 자동 검사 훅 (PostToolUse: Edit / Write)
#
# 목적 : Claude Code 가 파일을 쓰거나 고칠 때마다, Supabase 키처럼
#        보이는 문자열이 git 에 올라갈 파일에 섞이지 않았는지 검사한다.
# 이유 : 이 프로젝트는 .env.local 에 Supabase 키를 두고 쓰는데,
#        키가 저장소에 올라가면 과제 감점이자 실제 보안 사고가 된다.
#        사람이 매번 확인하는 대신 자동으로 걸리게 했다.
# 기록 : .claude/hooks/secret-scan.log  (파일 이름만 남기고 값은 남기지 않음)
# ---------------------------------------------------------------
set -u

cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0

LOG=".claude/hooks/secret-scan.log"
mkdir -p "$(dirname "$LOG")" 2>/dev/null
STAMP="$(date '+%Y-%m-%d %H:%M:%S')"

# 실제 "값" 형태만 탐지한다. 변수 이름(NEXT_PUBLIC_...)이나
# 문서의 주의 문구는 걸리지 않도록 일부러 좁게 잡았다.
PATTERN='sb_secret_[A-Za-z0-9_-]{10,}|sb_publishable_[A-Za-z0-9_-]{10,}|eyJ[A-Za-z0-9_-]{30,}|https://[a-z0-9]{15,}\.supabase\.co'

# 추적 중인 파일 + 아직 추적 안 되지만 .gitignore 에 걸리지 않은 파일
TARGETS="$( { git ls-files; git ls-files -o --exclude-standard; } 2>/dev/null | sort -u )"

if [ -z "$TARGETS" ]; then
  echo "$STAMP  SKIP  검사할 파일 없음" >> "$LOG"
  exit 0
fi

HITS=""
while IFS= read -r f; do
  [ -f "$f" ] || continue
  if grep -qIE "$PATTERN" "$f" 2>/dev/null; then
    HITS="${HITS}${f}"$'\n'
  fi
done <<< "$TARGETS"

COUNT="$(printf '%s' "$TARGETS" | grep -c . )"

if [ -n "$HITS" ]; then
  # 로그에는 "파일 이름"만 남긴다. 키 값 자체는 절대 기록하지 않는다.
  echo "$STAMP  FAIL  비밀키 의심 문자열 발견 (파일 $(printf '%s' "$HITS" | grep -c .)개)" >> "$LOG"
  printf '%s' "$HITS" | sed 's/^/                       - /' >> "$LOG"
  echo "[보안 훅] 커밋 대상 파일에서 비밀키로 보이는 문자열을 찾았습니다." >&2
  echo "[보안 훅] .claude/hooks/secret-scan.log 를 확인하고, 값을 .env.local 로 옮기세요." >&2
  exit 2
fi

echo "$STAMP  OK    통과 (검사 파일 ${COUNT}개)" >> "$LOG"
exit 0
