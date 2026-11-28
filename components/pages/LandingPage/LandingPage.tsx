import { StarterHeader } from "@/components/organisms/StarterHeader/StarterHeader";
import { StarterIntro } from "@/components/organisms/StarterIntro/StarterIntro";
import { StarterSpecCard } from "@/components/organisms/StarterSpecCard/StarterSpecCard";

export function LandingPage() {
  return (
    <div className="kuta-grid-bg relative flex min-h-screen flex-col text-[#0b0b0c]">
      <StarterHeader />
      <main className="mx-auto flex w-full max-w-[1040px] flex-1 items-center px-6 py-14 md:py-20">
        <div className="kuta-rise grid w-full grid-cols-1 items-center gap-12 border border-[rgba(11,11,12,0.12)] bg-[#ffffff] p-8 sm:p-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <StarterIntro />
          </div>
          <div className="lg:col-span-5">
            <StarterSpecCard />
          </div>
        </div>
      </main>
    </div>
  );
}
