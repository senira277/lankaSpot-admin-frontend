import type { Metadata } from "next";
import { AdminAmendFlow } from "@/components/admin/AdminAmendFlow";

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
    <AdminAmendFlow
      advertisementRef={params.advertisementRef ?? null}
      requestedFlags={{
        property: params.property === "true",
        media: params.media === "true",
      }}
    />
  );
}
