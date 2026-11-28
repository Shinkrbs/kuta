import type {
  StatusPillProps,
  StatusTone,
} from "@/components/entities/ui.type";

const TONE_STYLES: Record<StatusTone, string> = {
  dark: "bg-[#0b0b0c] text-[#ffffff] border border-[#0b0b0c]",
  light:
    "bg-[#f4f4f5] text-[#0b0b0c] border border-[rgba(11,11,12,0.14)]",
};

export function StatusPill({ children, tone = "light" }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-medium leading-tight ${TONE_STYLES[tone]}`}
    >
      {children}
    </span>
  );
}
