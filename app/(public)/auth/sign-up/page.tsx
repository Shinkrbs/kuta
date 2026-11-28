import type { AuthRouteSearchParams } from "@/components/entities/auth.type";
import { SignUpPage } from "@/components/pages/SignUpPage/SignUpPage";

export default function SignUpRoute({
  searchParams,
}: {
  searchParams: AuthRouteSearchParams;
}) {
  return <SignUpPage searchParams={searchParams} />;
}
