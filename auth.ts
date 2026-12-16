import NextAuth from "next-auth";
import Keycloak from "next-auth/providers/keycloak";

type KeycloakToken = {
  access_token?: string;
  id_token?: string;
  expires_at?: number;
  refresh_token?: string;
  error?: "RefreshTokenError";
  roles?: string[];
  sub?: string;
};
function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

const ADMIN_AUTH_SECRET = requiredEnv("ADMIN_AUTH_SECRET");
const ADMIN_AUTH_KEYCLOAK_ID = requiredEnv("ADMIN_AUTH_KEYCLOAK_ID");
const ADMIN_AUTH_KEYCLOAK_ISSUER = `${requiredEnv("ADMIN_AUTH_KEYCLOAK_HOST")}${requiredEnv("ADMIN_AUTH_KEYCLOAK_PARAMS")}`;

function getRealmRoles(accessToken?: string): string[] {
  if (!accessToken) return [];

  try {
    const payload = JSON.parse(
      Buffer.from(accessToken.split(".")[1], "base64url").toString("utf8")
    );

    const realmRoles = payload.realm_access?.roles ?? [];
    const clientRoles = payload.resource_access?.[ADMIN_AUTH_KEYCLOAK_ID]?.roles ?? [];
    return [...new Set([...realmRoles, ...clientRoles])];
  } catch {
    return [];
  }
}

async function refreshAccessToken(
  token: KeycloakToken
): Promise<KeycloakToken> {
  if (!token.refresh_token) {
    return { ...token, error: "RefreshTokenError" };
  }

  try {
    const response = await fetch(
      `${ADMIN_AUTH_KEYCLOAK_ISSUER}/protocol/openid-connect/token`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          client_id: ADMIN_AUTH_KEYCLOAK_ID,
          grant_type: "refresh_token",
          refresh_token: token.refresh_token,
        }),
        cache: "no-store",
      }
    );

    const refreshed = await response.json();

    if (!response.ok) {
      console.error("Access token refresh failed:", {
        status: response.status,
        error: refreshed.error,
        description: refreshed.error_description,
      });

      return { ...token, error: "RefreshTokenError" };
    }

    if (!refreshed.access_token || !refreshed.expires_in) {
      return { ...token, error: "RefreshTokenError" };
    }

    return {
      ...token,
      access_token: refreshed.access_token,
      expires_at: Math.floor(Date.now() / 1000 + refreshed.expires_in),
      refresh_token: refreshed.refresh_token ?? token.refresh_token,
      roles: getRealmRoles(refreshed.access_token),
      error: undefined,
    };
  } catch (error) {
    console.error("Access token refresh request failed:", error);
    return { ...token, error: "RefreshTokenError" };
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Keycloak({
      clientId: ADMIN_AUTH_KEYCLOAK_ID,
      issuer: ADMIN_AUTH_KEYCLOAK_ISSUER,
    }),
  ],
  secret: ADMIN_AUTH_SECRET,

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, account }) {
      const keycloakToken = token as typeof token & KeycloakToken;

      if (account) {
        if (!account.access_token || !account.expires_at) {
          return {
            ...keycloakToken,
            error: "RefreshTokenError",
          };
        }

        return {
          ...keycloakToken,
          access_token: account.access_token,
          id_token: account.id_token,
          expires_at: account.expires_at,
          refresh_token: account.refresh_token,
          roles: getRealmRoles(account.access_token),
          error: undefined,
        };
      }

      // Once refresh has failed, require a fresh login rather than
      // repeatedly attempting to use the invalid token.
      if (keycloakToken.error === "RefreshTokenError") {
        return keycloakToken;
      }

      // Reuse the access token while it has more than 60 seconds remaining.
      if (
        keycloakToken.access_token &&
        keycloakToken.expires_at &&
        Date.now() < keycloakToken.expires_at * 1000 - 60_000
      ) {
        return keycloakToken;
      }

      // Expired or nearly expired: attempt refresh.
      return refreshAccessToken(keycloakToken);
    },

    async session({ session, token }) {
      const keycloakToken = token as typeof token & KeycloakToken;

      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.roles = keycloakToken.roles ?? [];
      }

      // Safe status only; never expose access or refresh tokens.
      if (keycloakToken.error) {
        (session as typeof session & { error?: string }).error =
          keycloakToken.error;
      }

      return session;
    },
  },
});
