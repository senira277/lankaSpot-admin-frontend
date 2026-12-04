
"use client";

import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { getSafeRedirectPath } from "@/lib/auth/redirect";

export function SignInForm() {
  const search = useSearchParams();

  const handleSignIn = () => {
    const redirectTo = getSafeRedirectPath(search.get("next"), "/");

    void signIn("keycloak", { redirectTo });
  };

  return (
      <div className="w-full max-w-[440px] rounded-3xl border border-slate-200 bg-white p-7 shadow-xl sm:p-9">
        <div className="mb-9 flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-[#fe6b00] text-lg font-extrabold text-white">
            L
          </span>

          <strong className="text-lg">
            lankaspot<span className="text-[#fe6b00]">.lk</span>
          </strong>
        </div>

        <p className="text-xs font-extrabold tracking-[.12em] text-[#a04100]">
          SECURE WORKSPACE
        </p>

        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          Sign in to LankaSpot
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Continue securely with Keycloak. Your account role determines which workspace you can access.
        </p>

        <Button
          type="button"
          onClick={handleSignIn}
          className="mt-7 w-full rounded-xl bg-[#fe6b00] py-3.5 text-sm font-extrabold text-white"
        >
          Continue to sign in
        </Button>

      </div>
  );
}
