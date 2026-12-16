
"use client";

import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { getSafeRedirectPath } from "@/lib/auth/redirect";

export function SignInForm() {
  const search = useSearchParams();
  const accessNotice = search.get("reason") === "unauthorized";

  const handleSignIn = () => {
    const redirectTo = getSafeRedirectPath(search.get("next"), "/");

    void signIn("keycloak", { redirectTo });
  };

  return (
      <div className="w-full max-w-[440px] rounded-3xl border border-slate-200 bg-white p-7 shadow-xl sm:p-9">
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          Sign in to LankaSpot
        </h1>

        {accessNotice && (
          <p role="status" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800">
            This account does not have access to that workspace. Sign in with an authorized account.
          </p>
        )}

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
