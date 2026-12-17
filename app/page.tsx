import Calendar from "@/components/Calendar";
import DayPanel from "@/components/DayPanel";
import MemberLegend from "@/components/MemberLegend";
import { isValidDate, isValidMonth, shiftMonth, todayInSeoul } from "@/lib/date";
import { getSupabase, type Event } from "@/lib/supabase";

export default async function Home({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const today = todayInSeoul();

  const month =
    typeof params.month === "string" && isValidMonth(params.month)
      ? params.month
      : today.slice(0, 7);

  // 선택 날짜가 없거나 다른 달이면: 이번 달은 오늘, 그 외에는 1일
  const selectedDate =
    typeof params.date === "string" &&
    isValidDate(params.date) &&
    params.date.startsWith(month)
      ? params.date
      : today.startsWith(month)
        ? today
        : `${month}-01`;

  const supabase = getSupabase();
  let events: Event[] = [];
  let loadFailed = false;

  if (supabase) {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .gte("event_date", `${month}-01`)
      .lt("event_date", `${shiftMonth(month, 1)}-01`)
      // 종일 일정(start_time 없음)이 먼저, 그다음 시간순
      .order("start_time", { ascending: true, nullsFirst: true })
      .order("created_at", { ascending: true });

    if (error) {
      console.error("일정 조회 실패:", error);
      loadFailed = true;
    } else {
      events = data as Event[];
    }
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 p-2 sm:p-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-xl font-bold sm:text-2xl">📅 우리 가족 달력</h1>
        <MemberLegend />
      </header>

      {!supabase && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
          Supabase 설정이 필요합니다. <code>.env.local</code> 파일에{" "}
          <code className="break-all">NEXT_PUBLIC_SUPABASE_URL</code> 과{" "}
          <code className="break-all">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>{" "}
          를 입력한 뒤 서버를 다시 실행해 주세요.
        </p>
      )}
      {loadFailed && (
        <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm">
          일정을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr] lg:items-start">
        <Calendar
          month={month}
          today={today}
          selectedDate={selectedDate}
          events={events}
        />
        <DayPanel
          date={selectedDate}
          events={events.filter((event) => event.event_date === selectedDate)}
          disabled={!supabase}
        />
      </div>
    </main>
  );
}
