import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { MemberName } from "./members";

export type Event = {
  id: string;
  member: MemberName;
  title: string;
  event_date: string; // YYYY-MM-DD
  all_day: boolean;
  start_time: string | null; // HH:MM:SS
  end_time: string | null;
  created_at: string;
  updated_at: string;
};

// 환경변수가 없으면 null 을 돌려주고, 화면에서 설정 안내를 띄웁니다.
export function getSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createClient(url, key, { auth: { persistSession: false } });
}
