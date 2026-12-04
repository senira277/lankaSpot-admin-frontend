import type { ReactNode } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { ADMIN_ROLE } from "@/lib/auth/roles";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute requiredRole={ADMIN_ROLE}>
      <WorkspaceShell>{children}</WorkspaceShell>
    </ProtectedRoute>
  );
}
