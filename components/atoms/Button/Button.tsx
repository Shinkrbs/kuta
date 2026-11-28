import Link from "next/link";
import type {
  ButtonProps,
  ButtonVariant,
} from "@/components/entities/ui.type";

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#0b0b0c] text-[#ffffff] border border-[#0b0b0c] hover:bg-[#1c1c1f]",
  ghost:
    "bg-[#ffffff] text-[#0b0b0c] border border-[rgba(11,11,12,0.22)] hover:border-[#0b0b0c] hover:bg-[#f4f4f5]",
};

export function Button({
  children,
  variant = "primary",
  href,
  onClick,
  type = "button",
  disabled = false,
  className = "",
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-[2px] px-5 py-2.5 font-sans text-[14px] font-medium leading-none tracking-[-0.01em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";
  const classes = `${base} ${VARIANT_STYLES[variant]} ${className}`.trim();

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {children}
    </button>
  );
}
