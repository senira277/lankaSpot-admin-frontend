export const ADMIN_ROLE = "ADMIN";
export const SUPER_ADMIN_ROLE = "SUPER_ADMIN";

export function hasRole(roles: readonly string[] | null | undefined, requiredRole: string): boolean {
  const expected = requiredRole.trim().toUpperCase();
  return Boolean(expected) && (roles ?? []).some((role) => role.trim().toUpperCase() === expected);
}

export function hasRoleForArea(
  roles: readonly string[] | null | undefined,
  requiredRole: string,
): boolean {
  const expected = requiredRole.trim().toUpperCase();
  if (expected === ADMIN_ROLE) {
    return hasRole(roles, ADMIN_ROLE) || hasRole(roles, SUPER_ADMIN_ROLE);
  }
  return hasRole(roles, requiredRole);
}
