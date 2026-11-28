"use client";

import type { ErrorPageProps } from "@/components/entities/auth.type";
import { ErrorCard } from "@/components/organisms/ErrorCard/ErrorCard";
import { StarterHeader } from "@/components/organisms/StarterHeader/StarterHeader";

export function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <div className="kuta-grid-bg flex min-h-screen flex-col text-[#0b0b0c]">
      <StarterHeader />
      <main className="mx-auto flex w-full max-w-[1040px] flex-1 items-center justify-center px-6 py-14">
        <ErrorCard error={error} reset={reset} />
      </main>
    </div>
  );
}
