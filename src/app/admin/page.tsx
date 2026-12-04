import type { Metadata } from "next";
import { AdminHub } from "@/components/admin/AdminHub";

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
  return <AdminHub amendmentsSubmitted={amendmentsSubmitted === "1"} />;
}
