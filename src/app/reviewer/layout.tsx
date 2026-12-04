import type { ReactNode } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { REVIEWER_ROLE } from "@/lib/auth/roles";

export default function ReviewerLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute requiredRole={REVIEWER_ROLE}>
      <WorkspaceShell>{children}</WorkspaceShell>
    </ProtectedRoute>
  );
}
