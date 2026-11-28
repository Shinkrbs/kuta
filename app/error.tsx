"use client";

import { ErrorPage } from "@/components/pages/ErrorPage/ErrorPage";
import type { ErrorPageProps } from "@/components/entities/auth.type";

export default function GlobalRouteError({ error, reset }: ErrorPageProps) {
  return <ErrorPage error={error} reset={reset} />;
}
