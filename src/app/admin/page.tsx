import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminHub } from "@/components/admin/AdminHub";
import { ADMIN_ROLE } from "@/lib/auth/roles";

export const metadata: Metadata = {
  title: "Admin Hub",
  robots: { index: false, follow: false },
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ amendmentsSubmitted?: string }>;
}) {
  const { amendmentsSubmitted } = await searchParams;
  return (
    <ProtectedRoute requiredRole={ADMIN_ROLE}>
      <AdminHub amendmentsSubmitted={amendmentsSubmitted === "1"} />
    </ProtectedRoute>
  );
}
