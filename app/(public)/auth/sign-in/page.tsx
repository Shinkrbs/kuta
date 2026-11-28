import type { AuthRouteSearchParams } from "@/components/entities/auth.type";
import { SignInPage } from "@/components/pages/SignInPage/SignInPage";

export default function SignInRoute({
  searchParams,
}: {
  searchParams: AuthRouteSearchParams;
}) {
  return <SignInPage searchParams={searchParams} />;
}
