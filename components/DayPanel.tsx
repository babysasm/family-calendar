"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteEvent } from "@/app/actions";
import EventForm from "@/components/EventForm";
import { calendarHref, formatDate } from "@/lib/date";
import { getMemberColor } from "@/lib/members";
import type { Event } from "@/lib/supabase";

type Props = {
  date: string;
  events: Event[];
  disabled: boolean;
};

// 어느 날짜에서 연 것인지 함께 기억해서, 다른 날짜를 누르면 자동으로 사라지게 합니다.
type FormState = { date: string; event?: Event };
type Notice = { date: string; ok: boolean; message: string };

function formatTime(event: Event): string {
  if (event.all_day || !event.start_time) return "종일";
  const start = event.start_time.slice(0, 5);
  return event.end_time ? `${start} ~ ${event.end_time.slice(0, 5)}` : start;
}

export default function DayPanel({ date, events, disabled }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<FormState | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isPending, startTransition] = useTransition();
  const openForm = form?.date === date ? form : null;

  function open(event?: Event) {
    setNotice(null);
    setForm({ date, event });
  }

  function handleSaved(savedDate: string, message: string) {
    setForm(null);
    setNotice({ date: savedDate, ok: true, message });
    if (savedDate !== date) router.push(calendarHref(savedDate), { scroll: false });
  }

  function handleDelete(event: Event) {
    if (!window.confirm(`'${event.title}' 일정을 삭제할까요?`)) return;
    setNotice(null);

    startTransition(async () => {
      try {
        const result = await deleteEvent(event.id);
        setNotice({ date, ...result });
      } catch {
        setNotice({ date, ok: false, message: "연결에 실패했습니다. 인터넷 상태를 확인해 주세요." });
      }
    });
  }

  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-lg border bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">{formatDate(date)}</h2>
        {!openForm && (
          <button
            type="button"
            onClick={() => open()}
            disabled={disabled}
            className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white disabled:opacity-50"
          >
            일정 추가
          </button>
        )}
      </div>

      {notice?.date === date && (
        <p role="status" className={`text-sm ${notice.ok ? "text-green-700" : "text-red-600"}`}>
          {notice.message}
        </p>
      )}

      {openForm ? (
        <EventForm
          key={openForm.event?.id ?? `new-${date}`}
          date={date}
          event={openForm.event}
          onSaved={handleSaved}
          onCancel={() => setForm(null)}
        />
      ) : events.length === 0 ? (
        <p className="text-sm text-gray-500">등록된 일정이 없습니다.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {events.map((event) => (
            <li
              key={event.id}
              className="flex items-center justify-between gap-2 border-l-4 pl-2"
              style={{ borderColor: getMemberColor(event.member) }}
            >
              <div className="min-w-0 text-sm">
                <p className="text-gray-500">
                  {event.member} · {formatTime(event)}
                </p>
                <p className="break-words font-medium">{event.title}</p>
              </div>
              <div className="flex shrink-0 gap-1 text-sm">
                <button type="button" onClick={() => open(event)} className="rounded-md border px-2 py-1">
                  수정
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(event)}
                  disabled={isPending}
                  className="rounded-md border px-2 py-1 text-red-600 disabled:opacity-50"
                >
                  삭제
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
