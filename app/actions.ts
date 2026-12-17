"use server";

import { revalidatePath } from "next/cache";
import { isValidDate } from "@/lib/date";
import { isMemberName } from "@/lib/members";
import { getSupabase } from "@/lib/supabase";

export type ActionResult = { ok: boolean; message: string };

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const NOT_CONFIGURED = "Supabase 설정이 필요합니다.";
const NOT_FOUND = "이미 삭제된 일정입니다. 화면을 새로고침해 주세요.";

function fail(message: string): ActionResult {
  return { ok: false, message };
}

function read(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

// 검증을 통과하면 저장할 값을, 실패하면 오류 메시지를 돌려줍니다.
function validate(formData: FormData) {
  const member = read(formData, "member");
  const title = read(formData, "title");
  const eventDate = read(formData, "event_date");
  const allDay = formData.get("all_day") === "on";
  const startTime = read(formData, "start_time");
  const endTime = read(formData, "end_time");

  if (!isMemberName(member)) return { error: "가족을 선택해 주세요." };
  if (!title) return { error: "제목을 입력해 주세요." };
  if ([...title].length > 40) return { error: "제목은 40자까지 입력할 수 있습니다." };
  if (!isValidDate(eventDate)) return { error: "날짜를 입력해 주세요." };

  if (allDay) {
    if (startTime || endTime) return { error: "종일 일정에는 시간을 넣을 수 없습니다." };
  } else {
    if (!TIME_PATTERN.test(startTime)) return { error: "시작 시간을 입력해 주세요." };
    if (endTime && !TIME_PATTERN.test(endTime)) return { error: "종료 시간이 올바르지 않습니다." };
    if (endTime && endTime <= startTime) return { error: "종료 시간은 시작 시간보다 뒤여야 합니다." };
  }

  return {
    values: {
      member,
      title,
      event_date: eventDate,
      all_day: allDay,
      start_time: allDay ? null : startTime,
      end_time: allDay ? null : endTime || null,
    },
  };
}

function toMessage(error: { code?: string }): string {
  console.error("일정 저장 실패:", error);
  if (error.code === "23505") return "같은 일정이 이미 있습니다.";
  return "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";
}

export async function createEvent(formData: FormData): Promise<ActionResult> {
  const supabase = getSupabase();
  if (!supabase) return fail(NOT_CONFIGURED);

  const { values, error: invalid } = validate(formData);
  if (!values) return fail(invalid);

  const { error } = await supabase.from("events").insert(values);
  if (error) return fail(toMessage(error));

  revalidatePath("/");
  return { ok: true, message: "일정을 추가했습니다." };
}

export async function updateEvent(id: string, formData: FormData): Promise<ActionResult> {
  const supabase = getSupabase();
  if (!supabase) return fail(NOT_CONFIGURED);

  const { values, error: invalid } = validate(formData);
  if (!values) return fail(invalid);

  const { data, error } = await supabase
    .from("events")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id");
  if (error) return fail(toMessage(error));
  if (data.length === 0) return fail(NOT_FOUND);

  revalidatePath("/");
  return { ok: true, message: "일정을 수정했습니다." };
}

export async function deleteEvent(id: string): Promise<ActionResult> {
  const supabase = getSupabase();
  if (!supabase) return fail(NOT_CONFIGURED);

  const { data, error } = await supabase.from("events").delete().eq("id", id).select("id");
  if (error) {
    console.error("일정 삭제 실패:", error);
    return fail("삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
  }

  revalidatePath("/");
  if (data.length === 0) return fail(NOT_FOUND);
  return { ok: true, message: "일정을 삭제했습니다." };
}
