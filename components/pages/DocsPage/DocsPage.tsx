import { DocsComingSoonCard } from "@/components/organisms/DocsComingSoonCard/DocsComingSoonCard";
import { StarterHeader } from "@/components/organisms/StarterHeader/StarterHeader";

export function DocsPage() {
  return (
    <div className="kuta-grid-bg flex min-h-screen flex-col text-[#0b0b0c]">
      <StarterHeader />
      <main className="mx-auto flex w-full max-w-[1040px] flex-1 items-center justify-center px-6 py-14">
        <DocsComingSoonCard />
      </main>
    </div>
  );
}
