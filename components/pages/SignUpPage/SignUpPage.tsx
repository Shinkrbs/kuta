import { Suspense } from "react";
import type { AuthRouteSearchParams } from "@/components/entities/auth.type";
import { SignUpForm } from "@/components/organisms/SignUpForm/SignUpForm";
import { StarterHeader } from "@/components/organisms/StarterHeader/StarterHeader";
import { callbackURLSchema } from "@/lib/entities/auth.type";

async function SignUpContent({
  searchParams,
}: {
  searchParams: AuthRouteSearchParams;
}) {
  const params = await searchParams;
  const safeCallback = params.callbackURL
    ? callbackURLSchema.parse(params.callbackURL)
    : "/dashboard";
  return <SignUpForm callbackURL={safeCallback} />;
}

export function SignUpPage({
  searchParams,
}: {
  searchParams: AuthRouteSearchParams;
}) {
  return (
    <div className="kuta-grid-bg flex min-h-screen flex-col text-[#0b0b0c]">
      <StarterHeader />
      <main className="mx-auto flex w-full max-w-[1040px] flex-1 items-center justify-center px-6 py-14">
        <Suspense fallback={<SignUpForm />}>
          <SignUpContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
