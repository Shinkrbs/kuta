import { Button } from "@/components/atoms/Button/Button";
import { StatusPill } from "@/components/atoms/StatusPill/StatusPill";
import {
  KUTA_LORE,
  type PrivateWelcomeCardProps,
} from "@/components/entities/private.type";
import { SignOutButton } from "@/components/molecules/SignOutButton/SignOutButton";

export function PrivateWelcomeCard({ user }: PrivateWelcomeCardProps) {
  return (
    <div className="w-full max-w-[680px] border border-[rgba(11,11,12,0.16)] bg-[#ffffff] p-8 sm:p-12">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(11,11,12,0.1)] pb-4">
        <span className="font-mono text-[11px] text-[#5e5e66]">
          Authenticated
        </span>
        <div className="flex items-center gap-2">
          <StatusPill tone="light">{user.email}</StatusPill>
          <StatusPill tone="dark">{user.role}</StatusPill>
        </div>
      </div>

      <h1 className="mt-7 font-sans text-[32px] font-semibold leading-[1.15] tracking-[-0.03em] text-[#0b0b0c] sm:text-[38px]">
        This is a sample private page
      </h1>
      <p className="mt-2 font-sans text-[15px] text-[#5e5e66]">
        You made it past the gate,{" "}
        <strong className="font-semibold text-[#0b0b0c]">{user.name}</strong>.
      </p>

      <div className="mt-8 border border-[rgba(11,11,12,0.12)] bg-[#f4f4f5] p-6">
        <h2 className="font-mono text-[12px] font-semibold uppercase tracking-[0.04em] text-[#0b0b0c]">
          {KUTA_LORE.heading}
        </h2>
        <div className="mt-3 space-y-3 font-sans text-[14px] leading-6 text-[#0b0b0c]/85">
          {KUTA_LORE.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <SignOutButton />
        <Button href="/" variant="ghost">
          Back to landing
        </Button>
      </div>
    </div>
  );
}
