import { Suspense } from "react";
import type { AuthRouteSearchParams } from "@/components/entities/auth.type";
import { SignInForm } from "@/components/organisms/SignInForm/SignInForm";
import { StarterHeader } from "@/components/organisms/StarterHeader/StarterHeader";
import { callbackURLSchema } from "@/lib/entities/auth.type";

async function SignInContent({
  searchParams,
}: {
  searchParams: AuthRouteSearchParams;
}) {
  const params = await searchParams;
  const safeCallback = params.callbackURL
    ? callbackURLSchema.parse(params.callbackURL)
    : "/dashboard";
  return <SignInForm callbackURL={safeCallback} />;
}

export function SignInPage({
  searchParams,
}: {
  searchParams: AuthRouteSearchParams;
}) {
  return (
    <div className="kuta-grid-bg flex min-h-screen flex-col text-[#0b0b0c]">
      <StarterHeader />
      <main className="mx-auto flex w-full max-w-[1040px] flex-1 items-center justify-center px-6 py-14">
        <Suspense fallback={<SignInForm />}>
          <SignInContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
