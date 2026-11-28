"use client";

import { Button } from "@/components/atoms/Button/Button";
import { StatusPill } from "@/components/atoms/StatusPill/StatusPill";
import type { ErrorPageProps } from "@/components/entities/auth.type";

export function ErrorCard({ error, reset }: ErrorPageProps) {
  return (
    <div className="w-full max-w-[480px] border border-[rgba(11,11,12,0.18)] bg-[#ffffff] p-8 sm:p-10">
      <div className="flex items-center justify-between border-b border-[rgba(11,11,12,0.1)] pb-4">
        <span className="font-mono text-[11px] text-[#5e5e66]">
          Fig. 00 · Runtime error
        </span>
        <StatusPill tone="dark">500</StatusPill>
      </div>

      <h1 className="mt-6 font-sans text-[28px] font-semibold leading-[1.15] tracking-[-0.03em] text-[#0b0b0c]">
        This page failed to render.
      </h1>
      <p className="mt-3 font-sans text-[14px] leading-6 text-[#5e5e66]">
        An unexpected error interrupted this request. Try again or return home.
      </p>

      {error.digest && (
        <p className="mt-4 border border-[rgba(11,11,12,0.1)] bg-[#f4f4f5] px-3 py-2 font-mono text-[12px] text-[#0b0b0c]">
          Digest: {error.digest}
        </p>
      )}

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <Button type="button" variant="primary" onClick={reset}>
          Try again
        </Button>
        <Button href="/" variant="ghost">
          Return home
        </Button>
      </div>
    </div>
  );
}
