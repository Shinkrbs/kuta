"use client";

import Link from "next/link";
import { BrandMark } from "@/components/atoms/BrandMark/BrandMark";
import { Button } from "@/components/atoms/Button/Button";
import { Input } from "@/components/atoms/Input/Input";
import type { AuthPageProps } from "@/components/entities/auth.type";
import { FormAlert } from "@/components/molecules/FormAlert/FormAlert";
import { signUpAction } from "@/lib/domain/actions/auth/sign_up.action";
import { useAuthForm } from "@/lib/hooks/useAuthForm";

export function SignUpForm({ callbackURL = "/dashboard" }: AuthPageProps) {
  const { error, formAction, isPending } = useAuthForm(signUpAction);

  return (
    <div className="w-full max-w-[420px] border border-[rgba(11,11,12,0.16)] bg-[#ffffff] p-8 sm:p-10">
      <div className="flex items-center justify-between">
        <BrandMark size="sm" href="/" />
      </div>

      <h1 className="mt-6 font-sans text-[26px] font-semibold tracking-[-0.03em] text-[#0b0b0c]">
        Create your account
      </h1>
      <p className="mt-1.5 font-sans text-[14px] text-[#5e5e66]">
        New accounts start with the standard user role.
      </p>

      {error && (
        <div className="mt-5">
          <FormAlert message={error} />
        </div>
      )}

      <form action={formAction} className="mt-6 flex flex-col gap-4">
        <input type="hidden" name="callbackURL" value={callbackURL} />
        <Input
          id="sign-up-name"
          name="name"
          type="text"
          label="Full name"
          placeholder="Ada Lovelace"
          autoComplete="name"
          required
        />
        <Input
          id="sign-up-email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <Input
          id="sign-up-password"
          name="password"
          type="password"
          label="Password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <Button
          type="submit"
          variant="primary"
          disabled={isPending}
          className="mt-2 w-full"
        >
          {isPending ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="mt-6 border-t border-[rgba(11,11,12,0.1)] pt-5 font-sans text-[13px] text-[#5e5e66]">
        Already have an account?{" "}
        <Link
          href={`/auth/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`}
          className="font-medium text-[#0b0b0c] underline underline-offset-4 hover:text-[#5e5e66]"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
