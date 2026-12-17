"use client";

import { useState, useTransition, type FormEvent } from "react";
import { createEvent, updateEvent } from "@/app/actions";
import { MEMBERS } from "@/lib/members";
import type { Event } from "@/lib/supabase";

const FIELD_CLASS = "w-full min-w-0 rounded-md border bg-white px-2 py-1.5 disabled:bg-gray-100";

type Props = {
  date: string;
  event?: Event;
  onSaved: (date: string, message: string) => void;
  onCancel: () => void;
};

export default function EventForm({ date, event, onSaved, onCancel }: Props) {
  const [allDay, setAllDay] = useState(event?.all_day ?? false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  // form action 대신 onSubmit 을 써서, 저장에 실패해도 입력값이 지워지지 않게 합니다.
  function handleSubmit(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault();
    const formData = new FormData(submitEvent.currentTarget);
    setError("");

    startTransition(async () => {
      try {
        const result = event
          ? await updateEvent(event.id, formData)
          : await createEvent(formData);
        if (result.ok) onSaved(String(formData.get("event_date")), result.message);
        else setError(result.message);
      } catch {
        setError("연결에 실패했습니다. 인터넷 상태를 확인해 주세요.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 text-sm">
      <h3 className="font-semibold">{event ? "일정 수정" : "일정 추가"}</h3>

      <label className="flex flex-col gap-1">
        가족
        <select name="member" defaultValue={event?.member ?? ""} className={FIELD_CLASS}>
          <option value="" disabled>
            선택해 주세요
          </option>
          {MEMBERS.map((member) => (
            <option key={member.name} value={member.name}>
              {member.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        제목 (1~40자)
        <input name="title" defaultValue={event?.title} className={FIELD_CLASS} />
      </label>

      <label className="flex flex-col gap-1">
        날짜
        <input type="date" name="event_date" defaultValue={event?.event_date ?? date} className={FIELD_CLASS} />
      </label>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          name="all_day"
          checked={allDay}
          onChange={(changeEvent) => setAllDay(changeEvent.target.checked)}
        />
        종일
      </label>

      <div className="grid grid-cols-2 gap-2">
        <label className="flex min-w-0 flex-col gap-1">
          시작 시간
          <input
            type="time"
            name="start_time"
            defaultValue={event?.start_time?.slice(0, 5)}
            disabled={allDay}
            className={FIELD_CLASS}
          />
        </label>
        <label className="flex min-w-0 flex-col gap-1">
          종료 시간 (선택)
          <input
            type="time"
            name="end_time"
            defaultValue={event?.end_time?.slice(0, 5)}
            disabled={allDay}
            className={FIELD_CLASS}
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-md border px-3 py-1.5">
          취소
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-gray-900 px-3 py-1.5 text-white disabled:opacity-50"
        >
          {isPending ? "저장 중…" : "저장"}
        </button>
      </div>
    </form>
  );
}
