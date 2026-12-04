"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SessionProvider, useSession } from "next-auth/react";
import { markReady, setUser } from "@/lib/store/authSlice";
import { useAppDispatch } from "@/lib/store/hooks";

type SessionWithError = {
  error?: string;
};

export function AuthBootstrap() {
  const pathname = usePathname();
  const requiresSession = ["/admin", "/reviewer", "/advertisement-search"]
    .some((path) => pathname === path || pathname.startsWith(`${path}/`));

  return (
    <SessionProvider>
      <SessionHydrator pathname={pathname} requiresSession={requiresSession} />
    </SessionProvider>
  );
}

function SessionHydrator({
  pathname,
  requiresSession,
}: {
  pathname: string;
  requiresSession: boolean;
}) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { data, status } = useSession();

  useEffect(() => {
    if (status === "loading") return;

    const sessionError = (data as typeof data & SessionWithError)?.error;

    if (sessionError === "RefreshTokenError") {
      dispatch(setUser(null));
      dispatch(markReady());

      if (requiresSession) router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (data?.user?.id) {
      dispatch(
        setUser({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          roles: data.user.roles ?? [],
        })
      );
    } else {
      dispatch(setUser(null));
    }

    dispatch(markReady());
  }, [data, dispatch, pathname, requiresSession, router, status]);

  return null;
}
