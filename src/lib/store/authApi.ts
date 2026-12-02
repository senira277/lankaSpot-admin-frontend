// Authentication is handled by Auth.js/Keycloak. Keep auth state out of RTK Query.
export type User = {
  id: string;
  name?: string | null;
  email?: string | null;
  roles: string[];
};
