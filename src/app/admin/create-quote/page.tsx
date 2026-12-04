import type { Metadata } from "next";
import { AdminQuoteWizard } from "@/components/admin/AdminQuoteWizard";

export const metadata: Metadata = {
  title: "Create a quote",
  robots: { index: false, follow: false },
};

export default function AdminCreateQuotePage() {
  return <AdminQuoteWizard />;
}
