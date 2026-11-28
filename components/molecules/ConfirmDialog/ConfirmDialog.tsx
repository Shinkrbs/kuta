"use client";

import { useId, useTransition } from "react";
import { Button } from "@/components/atoms/Button/Button";
import type { ConfirmDialogProps } from "@/components/entities/ui.type";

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

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0b0c]/40 px-4 backdrop-blur-[1px]"
      onClick={isPending ? undefined : onCancel}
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

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="ghost"
            disabled={isPending}
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={isPending}
            onClick={() => startTransition(() => confirmAction())}
          >
            {isPending ? `${confirmLabel}...` : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
