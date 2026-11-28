import { StatusPill } from "@/components/atoms/StatusPill/StatusPill";

export function FormAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 border border-[#0b0b0c] bg-[#f4f4f5] px-3.5 py-2.5"
    >
      <StatusPill tone="dark">ERROR</StatusPill>
      <p className="font-sans text-[13px] leading-5 text-[#0b0b0c]">
        {message}
      </p>
    </div>
  );
}
