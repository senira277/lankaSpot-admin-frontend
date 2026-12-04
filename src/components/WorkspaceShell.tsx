"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardCheck,
  LayoutDashboard,
  Plus,
  Search,
  type LucideIcon,
} from "lucide-react";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { ADMIN_ROLE, REVIEWER_ROLE, hasRoleForArea } from "@/lib/auth/roles";
import { useAppSelector } from "@/lib/store/hooks";

type WorkspaceLink = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = hasRoleForArea(user?.roles, ADMIN_ROLE);
  const isReviewer = hasRoleForArea(user?.roles, REVIEWER_ROLE);

  const links: WorkspaceLink[] = [
    {
      label: "Dashboard",
      href: isAdmin ? "/admin" : "/reviewer",
      icon: LayoutDashboard,
    },
    {
      label: "Search advertisements",
      href: "/advertisement-search",
      icon: Search,
    },
    ...(isAdmin
      ? [{ label: "New quote", href: "/admin/create-quote", icon: Plus }]
      : []),
    ...(isAdmin && isReviewer
      ? [{ label: "Reviewer queue", href: "/reviewer", icon: ClipboardCheck }]
      : []),
  ];


  const profileName = user?.name?.trim() || user?.email || "Workspace user";
  const profileInitial = profileName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#faf9ff] lg:flex">
      <aside className="border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <Link
          href={isAdmin ? "/admin" : "/reviewer"}
          aria-label="LankaSpot workspace home"
          className="flex items-center gap-3 px-5 py-4"
        >
          <Image src="/assets/lankaspot-logo.png" alt="" width={38} height={38} />
          <span>
            <strong className="block text-base font-extrabold tracking-tight text-[#001332]">
              lankaspot.lk
            </strong>
            
          </span>
        </Link>

        <nav
          aria-label="Workspace navigation"
          className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:space-y-1 lg:overflow-visible lg:px-3"
        >
          {links.map(({ label, href, icon: Icon }) => {
            const active =
              pathname === href || (href !== "/admin" && href !== "/reviewer" && pathname.startsWith(`${href}/`));
            return (
              <Link
                key={`${label}-${href}`}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                  active
                    ? "bg-orange-50 text-[#a04100]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-[#001332]"
                }`}
              >
                <Icon size={17} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center justify-end gap-4 border-b border-slate-200 bg-white/95 px-5 py-3 shadow-sm backdrop-blur">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-indigo-50 text-sm font-extrabold text-[#334b72]">
              {profileInitial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-[#001332]">
                {profileName}
              </p>
              <p className="truncate text-xs font-medium text-slate-500">
                {user?.email && user.name ? `${user.email}` : ""}
                
              </p>
            </div>
          </div>
          <SignOutButton className="shrink-0 cursor-pointer rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50" />
        </header>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
