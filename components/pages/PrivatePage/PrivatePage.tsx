import { Suspense } from "react";
import { Button } from "@/components/atoms/Button/Button";
import { SignOutButton } from "@/components/molecules/SignOutButton/SignOutButton";
import { PrivateWelcomeCard } from "@/components/organisms/PrivateWelcomeCard/PrivateWelcomeCard";
import { StarterHeader } from "@/components/organisms/StarterHeader/StarterHeader";
import { getUserProfileAction } from "@/lib/domain/actions/users/get_user_profile.action";

async function PrivateContent() {
  const result = await getUserProfileAction();
  if (!result.ok) {
    return (
      <div className="w-full max-w-[680px] border border-[rgba(11,11,12,0.16)] bg-[#ffffff] p-8 sm:p-12">
        <p className="font-mono text-[12px] text-[#5e5e66]">Access unavailable</p>
        <p className="mt-2 font-sans text-[15px] text-[#0b0b0c]">{result.error}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <SignOutButton />
          <Button href="/" variant="ghost">
            Back to landing
          </Button>
        </div>
      </div>
    );
  }
  return <PrivateWelcomeCard user={result.data} />;
}

function PrivateFallback() {
  return (
    <div className="w-full max-w-[680px] border border-[rgba(11,11,12,0.16)] bg-[#ffffff] p-8 sm:p-12">
      <p className="font-mono text-[12px] text-[#5e5e66]">
        Verifying session...
      </p>
    </div>
  );
}

export function PrivatePage() {
  return (
    <div className="kuta-grid-bg flex min-h-screen flex-col text-[#0b0b0c]">
      <StarterHeader authenticated />
      <main className="mx-auto flex w-full max-w-[1040px] flex-1 items-center justify-center px-6 py-14">
        <Suspense fallback={<PrivateFallback />}>
          <PrivateContent />
        </Suspense>
      </main>
    </div>
  );
}
