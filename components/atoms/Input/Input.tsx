import type { InputProps } from "@/components/entities/auth.type";

export function Input({ label, id, className = "", ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="font-mono text-[11px] font-medium text-[#5e5e66]"
      >
        {label}
      </label>
      <input
        id={id}
        className={`w-full rounded-[2px] border border-[rgba(11,11,12,0.22)] bg-[#ffffff] px-3 py-2 font-sans text-[14px] text-[#0b0b0c] placeholder:text-[#5e5e66]/60 transition-colors duration-150 focus:border-[#0b0b0c] focus:outline-none ${className}`.trim()}
        {...props}
      />
    </div>
  );
}
