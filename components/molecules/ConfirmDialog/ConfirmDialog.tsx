"use client";

import { useId, useState, useTransition } from "react";
import { Button } from "@/components/atoms/Button/Button";
import type { ConfirmDialogProps } from "@/components/entities/ui.type";
import { FormAlert } from "@/components/molecules/FormAlert/FormAlert";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  onCancel,
  confirmAction,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleCancel = () => {
    setError(null);
    onCancel();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0b0c]/40 px-4 backdrop-blur-[1px]"
      onClick={isPending ? undefined : handleCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="w-full max-w-[400px] border border-[rgba(11,11,12,0.22)] bg-[#ffffff] p-6 shadow-[0_20px_50px_rgba(11,11,12,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-mono text-[11px] text-[#5e5e66]">Confirm action</p>
        <h2
          id={titleId}
          className="mt-2 font-sans text-[20px] font-semibold tracking-[-0.02em] text-[#0b0b0c]"
        >
          {title}
        </h2>
        <p
          id={descId}
          className="mt-2 font-sans text-[14px] leading-6 text-[#5e5e66]"
        >
          {description}
        </p>

        {error && (
          <div className="mt-4">
            <FormAlert message={error} />
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="ghost"
            disabled={isPending}
            onClick={handleCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                setError(null);
                const result = await confirmAction();
                if (result && !result.ok) {
                  setError(result.error ?? "Action failed. Please try again.");
                }
              })
            }
          >
            {isPending ? `${confirmLabel}...` : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
