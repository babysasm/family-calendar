import Link from "next/link";
import {
  calendarHref,
  formatDate,
  formatMonth,
  getMonthCells,
  shiftMonth,
} from "@/lib/date";
import { getMemberColor } from "@/lib/members";
import type { Event } from "@/lib/supabase";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const MAX_VISIBLE = 3;
const NAV_CLASS = "rounded-md border bg-white px-3 py-1 text-sm hover:bg-gray-100";

type Props = {
  month: string;
  today: string;
  selectedDate: string;
  events: Event[];
};

export default function Calendar({ month, today, selectedDate, events }: Props) {
  return (
    <section className="min-w-0">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{formatMonth(month)}</h2>
        <nav className="flex gap-1">
          <Link href={`/?month=${shiftMonth(month, -1)}`} className={NAV_CLASS}>
            이전 달
          </Link>
          <Link href={calendarHref(today)} className={NAV_CLASS}>
            오늘
          </Link>
          <Link href={`/?month=${shiftMonth(month, 1)}`} className={NAV_CLASS}>
            다음 달
          </Link>
        </nav>
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border bg-gray-200">
        {WEEKDAYS.map((weekday) => (
          <div key={weekday} className="bg-gray-50 py-1 text-center text-xs">
            {weekday}
          </div>
        ))}
        {getMonthCells(month).map((date, index) => {
          if (!date) return <div key={index} className="bg-gray-50" />;

          const dayEvents = events.filter((event) => event.event_date === date);
          const isSelected = date === selectedDate;

          return (
            <Link
              key={date}
              href={calendarHref(date)}
              scroll={false}
              aria-label={`${formatDate(date)}, 일정 ${dayEvents.length}개`}
              aria-current={isSelected ? "date" : undefined}
              className={`flex min-h-20 min-w-0 flex-col gap-0.5 p-0.5 sm:min-h-24 sm:p-1 ${
                isSelected
                  ? "bg-blue-50 ring-2 ring-inset ring-blue-500"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center self-start rounded-full text-xs ${
                  date === today ? "bg-gray-900 text-white" : ""
                }`}
              >
                {Number(date.slice(8))}
              </span>
              {dayEvents.slice(0, MAX_VISIBLE).map((event) => (
                <span
                  key={event.id}
                  className="truncate border-l-4 pl-0.5 text-[10px] leading-4 sm:text-xs"
                  style={{
                    borderColor: getMemberColor(event.member),
                    backgroundColor: `${getMemberColor(event.member)}1F`,
                  }}
                >
                  {event.member}
                  <span className="hidden sm:inline"> {event.title}</span>
                </span>
              ))}
              {dayEvents.length > MAX_VISIBLE && (
                <span className="text-[10px] text-gray-500">
                  +{dayEvents.length - MAX_VISIBLE}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
