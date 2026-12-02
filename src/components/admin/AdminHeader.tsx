"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { useAppSelector } from "@/lib/store/hooks";

export function AdminHeader({ wizard = false }: { wizard?: boolean }) {
  const pathname = usePathname();
  const user = useAppSelector((state) => state.auth.user);

  const links = [
    { label: "Admin Hub", href: "/admin" },
    { label: "Create Quote", href: "/admin/create-quote" },
  ];

  return (
    <header className="relative z-30 border-b border-slate-200 bg-white">
      <div className="page-width flex min-h-[68px] flex-wrap items-center justify-between gap-4 py-2">
        <div className="flex items-center gap-5">
          <Link
            href="/admin"
            className="flex shrink-0 cursor-pointer items-center gap-2"
            aria-label="LankaSpot Admin Hub"
          >
            <Image src="/assets/lankaspot-logo.png" alt="" width={36} height={36} />
            <span>
              <strong className="block text-base font-extrabold tracking-tight text-[#001332]">
                lankaspot.lk
              </strong>
              <span className="block text-[9px] font-bold tracking-[.12em] text-slate-500">
                ADMIN HUB
              </span>
            </span>
          </Link>

          {!wizard && (
            <nav aria-label="Admin navigation" className="hidden items-center gap-1 sm:flex">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-bold ${
                    pathname === link.href
                      ? "bg-orange-50 text-[#a04100]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-[#001332]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user?.name && (
            <span className="hidden max-w-48 truncate text-xs font-semibold text-slate-600 sm:block">
              {user.name}
            </span>
          )}
          <SignOutButton className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50" />
          {wizard && (
            <Link
              href="/admin"
              className="cursor-pointer rounded-lg px-2 py-2 text-xs font-bold text-slate-600 hover:text-[#001332]"
            >
              Exit
            </Link>
          )}
          {!wizard && (
            <Link
              href="/admin/create-quote"
              className="cursor-pointer rounded-lg bg-[#ff6900] px-3.5 py-2.5 text-xs font-extrabold text-white hover:bg-[#e96000]"
            >
              Create Quote
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
