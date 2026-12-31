export type TestDatabaseTarget = {
  mode?: string;
  host?: string;
  database?: string;
  expectedTestHost?: string;
  expectedTestDatabase?: string;
  productionHost?: string;
  productionDatabase?: string;
};

function normalized(value: string | undefined): string {
  return value?.trim().toLowerCase() ?? "";
}

/** Refuse development schema changes unless the exact isolated test target is declared. */
export function assertSafeTestDatabaseTarget(target: TestDatabaseTarget): void {
  const required: Array<keyof TestDatabaseTarget> = [
    "mode",
    "host",
    "database",
    "expectedTestHost",
    "expectedTestDatabase",
    "productionHost",
    "productionDatabase",
  ];
  const missing = required.filter((key) => !normalized(target[key]));
  if (missing.length) {
    throw new Error(`Refusing database initialization: unverified test target (${missing.join(", ")}).`);
  }
  if (normalized(target.mode) !== "test") {
    throw new Error("Refusing database initialization: LINGO_DB_MODE must be test outside production.");
  }

  const actualHost = normalized(target.host);
  const actualDatabase = normalized(target.database);
  const expectedTestHost = normalized(target.expectedTestHost);
  const expectedTestDatabase = normalized(target.expectedTestDatabase);
  const productionDatabase = normalized(target.productionDatabase);

  if (actualHost !== expectedTestHost || actualDatabase !== expectedTestDatabase) {
    throw new Error("Refusing database initialization: MySQL target does not match the declared test database.");
  }
  if (actualDatabase === productionDatabase) {
    throw new Error("Refusing database initialization: production database is not a valid test target.");
  }
}

/** Check explicit test/production intent even in optimized Next.js builds. */
export function assertSafeDatabaseTarget(target: TestDatabaseTarget & { runtime?: string }): void {
  if (normalized(target.mode) !== "production") {
    assertSafeTestDatabaseTarget(target);
    return;
  }
  if (target.runtime !== "production") {
    throw new Error("Refusing database initialization: production mode requires production runtime.");
  }
  if (!normalized(target.host) || !normalized(target.database) ||
      !normalized(target.productionHost) || !normalized(target.productionDatabase) ||
      normalized(target.host) !== normalized(target.productionHost) ||
      normalized(target.database) !== normalized(target.productionDatabase)) {
    throw new Error("Refusing database initialization: target must match the declared production database.");
  }
}
