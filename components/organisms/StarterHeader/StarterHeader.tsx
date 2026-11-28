import Link from "next/link";
import { BrandMark } from "@/components/atoms/BrandMark/BrandMark";
import { StatusPill } from "@/components/atoms/StatusPill/StatusPill";

export function StarterHeader({
  authenticated = false,
}: {
  authenticated?: boolean;
}) {
  return (
    <header className="w-full border-b border-[rgba(11,11,12,0.1)] bg-[#ffffff]/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between px-6">
        <BrandMark size="sm" href="/" />
        <div className="flex items-center gap-4">
          <StatusPill tone="light">v1.0</StatusPill>
          {authenticated ? (
            <Link
              href="/dashboard"
              className="font-sans text-[13px] font-medium text-[#0b0b0c]"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/auth/sign-in"
                className="font-sans text-[13px] font-medium text-[#5e5e66] transition-colors hover:text-[#0b0b0c]"
              >
                Sign in
              </Link>
              <Link
                href="/auth/sign-up"
                className="border border-[#0b0b0c] bg-[#0b0b0c] px-3 py-1 font-sans text-[12px] font-medium text-[#ffffff] transition-colors hover:bg-[#1c1c1f]"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
