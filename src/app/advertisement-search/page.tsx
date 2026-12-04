import type { Metadata } from "next";
import { AdvertisementSearch } from "@/components/advertisements/AdvertisementSearch";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { ADMIN_ROLE, REVIEWER_ROLE } from "@/lib/auth/roles";

export const metadata: Metadata = {
  title: "Search advertisements",
  robots: { index: false, follow: false },
};

export default function AdvertisementSearchPage() {
  return (
    <ProtectedRoute requiredAnyRole={[ADMIN_ROLE, REVIEWER_ROLE]}>
      <WorkspaceShell>
        <AdvertisementSearch />
      </WorkspaceShell>
    </ProtectedRoute>
  );
}
