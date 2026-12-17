// 날짜는 "YYYY-MM-DD", 달은 "YYYY-MM" 문자열로 다룹니다.
// 계산은 UTC 로만 해서 서버의 시간대에 영향을 받지 않게 합니다.

export function todayInSeoul(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function toDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function isValidDate(value: string): boolean {
  if (!/^(19|20)\d{2}-\d{2}-\d{2}$/.test(value)) return false;
  const date = toDate(value);
  return !Number.isNaN(date.getTime()) && toDateString(date) === value;
}

export function isValidMonth(value: string): boolean {
  return isValidDate(`${value}-01`);
}

export function shiftMonth(month: string, amount: number): string {
  const date = toDate(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + amount);
  return toDateString(date).slice(0, 7);
}

// 일요일부터 시작하는 달력 칸. 그 달에 속하지 않는 칸은 null 입니다.
export function getMonthCells(month: string): (string | null)[] {
  const first = toDate(`${month}-01`);
  const last = toDate(`${shiftMonth(month, 1)}-01`);
  last.setUTCDate(0);

  const cells: (string | null)[] = Array(first.getUTCDay()).fill(null);
  for (let day = 1; day <= last.getUTCDate(); day += 1) {
    cells.push(`${month}-${String(day).padStart(2, "0")}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function formatMonth(month: string): string {
  const [year, monthNumber] = month.split("-").map(Number);
  return `${year}년 ${monthNumber}월`;
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(toDate(date));
}

export function calendarHref(date: string): string {
  return `/?month=${date.slice(0, 7)}&date=${date}`;
}
