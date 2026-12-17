import { MEMBERS } from "@/lib/members";

export default function MemberLegend() {
  return (
    <ul className="flex flex-wrap gap-3 text-sm" aria-label="가족별 색">
      {MEMBERS.map((member) => (
        <li key={member.name} className="flex items-center gap-1">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: member.color }}
          />
          {member.name}
        </li>
      ))}
    </ul>
  );
}
