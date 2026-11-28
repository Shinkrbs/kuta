import Image from "next/image";
import Link from "next/link";
import type { BrandMarkProps } from "@/components/entities/ui.type";

export function BrandMark({
  size = "sm",
  showLabel = true,
  href,
}: BrandMarkProps) {
  const px = size === "md" ? 44 : 26;
  const imgClass =
    size === "md" ? "h-11 w-11 object-contain" : "h-6 w-6 object-contain";

  const content = (
    <>
      <Image
        src="/logo.svg"
        alt="Kuta logo"
        width={px}
        height={px}
        priority
        className={imgClass}
      />
      {showLabel && (
        <span className="font-sans text-[15px] font-semibold tracking-[-0.02em] text-[#0b0b0c]">
          Kuta
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]"
      >
        {content}
      </Link>
    );
  }

  return <span className="inline-flex items-center gap-2.5">{content}</span>;
}
