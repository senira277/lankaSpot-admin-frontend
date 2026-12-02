import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminAmendFlow } from "@/components/admin/AdminAmendFlow";
import { ADMIN_ROLE } from "@/lib/auth/roles";

export const metadata: Metadata = {
  title: "Amend advertisement",
  robots: { index: false, follow: false },
};

export default async function AdminAmendAdvertisementPage({
  searchParams,
}: {
  searchParams: Promise<{
    advertisementRef?: string;
    property?: string;
    media?: string;
  }>;
}) {
  const params = await searchParams;
  return (
    <ProtectedRoute requiredRole={ADMIN_ROLE}>
      <AdminAmendFlow
        advertisementRef={params.advertisementRef ?? null}
        requestedFlags={{
          property: params.property === "true",
          media: params.media === "true",
        }}
      />
    </ProtectedRoute>
  );
}
