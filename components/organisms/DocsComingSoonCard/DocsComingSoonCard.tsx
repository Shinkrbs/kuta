import { Button } from "@/components/atoms/Button/Button";
import { StatusPill } from "@/components/atoms/StatusPill/StatusPill";

export function DocsComingSoonCard() {
  return (
    <div className="w-full max-w-[460px] border border-[rgba(11,11,12,0.16)] bg-[#ffffff] p-8 sm:p-10">
      <div className="flex items-center justify-between border-b border-[rgba(11,11,12,0.1)] pb-4">
        <span className="font-mono text-[11px] text-[#5e5e66]">
          Documentation
        </span>
        <StatusPill tone="dark">COMING SOON</StatusPill>
      </div>

      <h1 className="mt-7 font-sans text-[30px] font-semibold leading-[1.15] tracking-[-0.03em] text-[#0b0b0c]">
        Docs coming soon.
      </h1>

      <div className="mt-7">
        <Button href="/" variant="primary">
          Back to landing
        </Button>
      </div>
    </div>
  );
}
