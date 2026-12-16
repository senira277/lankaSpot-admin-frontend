import { redirect } from "next/navigation";
import { auth } from "../../auth";
import { ADMIN_ROLE, REVIEWER_ROLE, hasRoleForArea } from "@/lib/auth/roles";

export default async function Page() {
  const session = await auth();
  const roles = session?.user?.roles;

  if (hasRoleForArea(roles, REVIEWER_ROLE)) redirect("/reviewer");
  if (hasRoleForArea(roles, ADMIN_ROLE)) redirect("/admin");
  if (session?.user) redirect("/api/logout?reason=unauthorized");

  redirect("/sign-in");
}
