import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "@/lib/auth/password";

describe("password hashing", () => {
  it("hashes with Argon2id and verifies only the correct password", async () => {
    const password = "correct-horse-battery";
    const passwordHash = await hashPassword(password);

    expect(passwordHash).not.toBe(password);
    await expect(verifyPassword({ password, hash: passwordHash })).resolves.toBe(true);
    await expect(
      verifyPassword({ password: "incorrect-password", hash: passwordHash }),
    ).resolves.toBe(false);
  });
});
