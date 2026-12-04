import type { Metadata } from "next";
import { ReviewerDashboard } from "@/components/reviewer/ReviewerDashboard";

export const metadata: Metadata = {
  title: "Advertisement review",
  description: "Review advertisements awaiting approval.",
  robots: { index: false, follow: false },
};

export default function ReviewerPage() {
  return <ReviewerDashboard />;
}
