import type { ReactNode } from "react";

export type ButtonVariant = "primary" | "ghost";

export type ButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
};

export type StatusTone = "dark" | "light";

export type StatusPillProps = {
  children: ReactNode;
  tone?: StatusTone;
};

export type BrandMarkProps = {
  size?: "sm" | "md";
  showLabel?: boolean;
  href?: string;
};

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  onCancel: () => void;
  confirmAction: () => Promise<void | { ok: boolean; error?: string }>;
};
