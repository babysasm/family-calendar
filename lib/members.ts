// 가족 이름과 색은 이 파일에서만 정의합니다.
// 이름을 바꾸면 supabase/schema.sql 의 member 목록도 함께 고쳐야 합니다.
export const MEMBERS = [
  { name: "엄마", color: "#E11D48" },
  { name: "아빠", color: "#2563EB" },
  { name: "진", color: "#059669" },
  { name: "원", color: "#D97706" },
  { name: "민", color: "#7C3AED" },
] as const;

export type MemberName = (typeof MEMBERS)[number]["name"];

export function isMemberName(value: string): value is MemberName {
  return MEMBERS.some((member) => member.name === value);
}

export function getMemberColor(name: MemberName): string {
  return MEMBERS.find((member) => member.name === name)?.color ?? "#6B7280";
}
