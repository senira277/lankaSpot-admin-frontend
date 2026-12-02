import { describe, expect, it } from "vitest";
import { ADMIN_ROLE, SUPER_ADMIN_ROLE, hasRoleForArea } from "./roles";

describe("hasRoleForArea", () => {
  it("allows ADMIN and SUPER_ADMIN into the admin area", () => {
    expect(hasRoleForArea([ADMIN_ROLE], ADMIN_ROLE)).toBe(true);
    expect(hasRoleForArea([SUPER_ADMIN_ROLE], ADMIN_ROLE)).toBe(true);
    expect(hasRoleForArea(["super_admin"], ADMIN_ROLE)).toBe(true);
  });

  it("rejects roles outside the admin boundary", () => {
    expect(hasRoleForArea(["ADVERTISER"], ADMIN_ROLE)).toBe(false);
    expect(hasRoleForArea(["REVIEWER"], ADMIN_ROLE)).toBe(false);
    expect(hasRoleForArea([], ADMIN_ROLE)).toBe(false);
  });
});
