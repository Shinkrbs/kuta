import type { InputHTMLAttributes } from "react";

export type InputProps = {
  label: string;
  id: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "id">;

export type AuthPageProps = {
  callbackURL?: string;
};

export type AuthRouteSearchParams = Promise<{
  callbackURL?: string;
}>;

export type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};
