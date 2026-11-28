import { BrandMark } from "@/components/atoms/BrandMark/BrandMark";
import { Button } from "@/components/atoms/Button/Button";
import { START_STEPS } from "@/components/entities/landing.type";
import { StartStepsList } from "@/components/molecules/StartStepsList/StartStepsList";

export function StarterIntro() {
  return (
    <div className="flex flex-col items-start">
      <div className="flex items-center gap-3">
        <BrandMark size="md" showLabel={false} />
      </div>

      <h1 className="mt-7 max-w-[18ch] font-sans text-[32px] font-semibold leading-[1.15] tracking-[-0.03em] text-[#0b0b0c] sm:text-[40px]">
        To get started, edit{" "}
        <code className="border border-[rgba(11,11,12,0.12)] bg-[#f4f4f5] px-2 py-0.5 font-mono text-[0.78em] font-medium">
          app/page.tsx
        </code>
        .
      </h1>

      <StartStepsList steps={START_STEPS} />

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button href="/docs" variant="primary">
          Read documentation
        </Button>
      </div>
    </div>
  );
}
