import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminQuoteWizard } from "@/components/admin/AdminQuoteWizard";
import { ADMIN_ROLE } from "@/lib/auth/roles";

export const metadata: Metadata = {
  title: "Create a quote",
  robots: { index: false, follow: false },
};

export default function AdminCreateQuotePage() {
  return (
    <ProtectedRoute requiredRole={ADMIN_ROLE}>
      <AdminQuoteWizard />
    </ProtectedRoute>
  );
}
