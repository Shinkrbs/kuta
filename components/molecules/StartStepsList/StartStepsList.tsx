import type { StartStep } from "@/components/entities/landing.type";

export function StartStepsList({ steps }: { steps: readonly StartStep[] }) {
  return (
    <ol className="mt-6 list-decimal space-y-2.5 pl-5 font-sans text-[14px] leading-6 text-[#5e5e66]">
      {steps.map((step) => (
        <li key={step.code}>
          {step.prefix}{" "}
          <code className="border border-[rgba(11,11,12,0.1)] bg-[#f4f4f5] px-1.5 py-0.5 font-mono text-[12px] text-[#0b0b0c]">
            {step.code}
          </code>{" "}
          {step.suffix}
        </li>
      ))}
    </ol>
  );
}
