import { afterEach, describe, expect, it } from "vitest";
import {
  createSessionToken,
  verifyAdminPassword,
  verifySessionToken,
} from "@/lib/admin-session";

const originalAdminPassword = process.env.ADMIN_PASSWORD;
const originalSessionSecret = process.env.SESSION_SECRET;

afterEach(() => {
  if (originalAdminPassword === undefined) {
    delete process.env.ADMIN_PASSWORD;
  } else {
    process.env.ADMIN_PASSWORD = originalAdminPassword;
  }

  if (originalSessionSecret === undefined) {
    delete process.env.SESSION_SECRET;
  } else {
    process.env.SESSION_SECRET = originalSessionSecret;
  }
});

describe("admin session", () => {
  it("fails closed when the admin password is not configured", async () => {
    delete process.env.ADMIN_PASSWORD;

    await expect(verifyAdminPassword("anything")).resolves.toBe(false);
  });

  it("compares the submitted password with the configured password", async () => {
    process.env.ADMIN_PASSWORD = "test-only-password";

    await expect(verifyAdminPassword("test-only-password")).resolves.toBe(true);
    await expect(verifyAdminPassword("incorrect-password")).resolves.toBe(
      false,
    );
  });

  it("accepts only a valid HMAC session token", async () => {
    process.env.SESSION_SECRET = "s".repeat(32);
    const token = await createSessionToken();

    await expect(verifySessionToken(token)).resolves.toBe(true);
    await expect(verifySessionToken(`${token}x`)).resolves.toBe(false);
    await expect(verifySessionToken(undefined)).resolves.toBe(false);
  });

  it("does not create sessions without a sufficiently long secret", async () => {
    process.env.SESSION_SECRET = "too-short";

    await expect(createSessionToken()).rejects.toThrow(
      "SESSION_SECRET is missing or too short",
    );
  });
});
