import { describe, expect, it } from "vitest";
import {
  ADMIN_ROLE,
  REVIEWER_ROLE,
  SUPER_ADMIN_ROLE,
  hasAnyRoleForArea,
  hasRoleForArea,
} from "./roles";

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

  it("keeps reviewer access exclusive to the reviewer role", () => {
    expect(hasRoleForArea([REVIEWER_ROLE], REVIEWER_ROLE)).toBe(true);
    expect(hasRoleForArea(["reviewer"], REVIEWER_ROLE)).toBe(true);
    expect(hasRoleForArea([ADMIN_ROLE], REVIEWER_ROLE)).toBe(false);
    expect(hasRoleForArea([SUPER_ADMIN_ROLE], REVIEWER_ROLE)).toBe(false);
    expect(hasRoleForArea(["ADVERTISER"], REVIEWER_ROLE)).toBe(false);
  });

  it("allows shared workspace pages for either admin or reviewer roles", () => {
    expect(hasAnyRoleForArea([ADMIN_ROLE], [ADMIN_ROLE, REVIEWER_ROLE])).toBe(true);
    expect(hasAnyRoleForArea([SUPER_ADMIN_ROLE], [ADMIN_ROLE, REVIEWER_ROLE])).toBe(true);
    expect(hasAnyRoleForArea([REVIEWER_ROLE], [ADMIN_ROLE, REVIEWER_ROLE])).toBe(true);
    expect(hasAnyRoleForArea(["ADVERTISER"], [ADMIN_ROLE, REVIEWER_ROLE])).toBe(false);
  });
});
