import { describe, expect, it } from "vitest";
import { validateClientEnv, validateServerEnv } from "@/lib/env";

describe("Environment Validation", () => {
  const validServerEnv = {
    NODE_ENV: "test",
    DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/pfm",
    BETTER_AUTH_SECRET: "a-very-secure-secret-key-with-at-least-32-chars",
    BETTER_AUTH_URL: "http://localhost:3000",
  };

  it("accepts valid server environment variables", () => {
    const env = validateServerEnv(validServerEnv);
    expect(env.DATABASE_URL).toBe(validServerEnv.DATABASE_URL);
    expect(env.BETTER_AUTH_URL).toBe(validServerEnv.BETTER_AUTH_URL);
  });

  it("rejects short BETTER_AUTH_SECRET", () => {
    expect(() =>
      validateServerEnv({
        ...validServerEnv,
        BETTER_AUTH_SECRET: "too-short",
      })
    ).toThrow(/BETTER_AUTH_SECRET/);
  });

  it("rejects non-postgres DATABASE_URL", () => {
    expect(() =>
      validateServerEnv({
        ...validServerEnv,
        DATABASE_URL: "mysql://localhost:3306/db",
      })
    ).toThrow(/DATABASE_URL/);
  });

  it("accepts Neon pooled DATABASE_URL and direct DIRECT_URL", () => {
    const env = validateServerEnv({
      ...validServerEnv,
      DATABASE_URL:
        "postgresql://user:pass@ep-demo-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require",
      DIRECT_URL:
        "postgresql://user:pass@ep-demo.ap-southeast-1.aws.neon.tech/neondb?sslmode=require",
    });
    expect(env.DIRECT_URL).toContain("neon.tech");
  });

  it("provides sensible defaults for client environment variables", () => {
    const env = validateClientEnv({});
    expect(env.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
    expect(env.NEXT_PUBLIC_APP_NAME).toBe("Personal Finance Management");
  });
});
