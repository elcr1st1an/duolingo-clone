import test from "node:test";
import assert from "node:assert/strict";
import { assertSafeTestDatabaseTarget } from "../src/lib/server/database-safety.ts";

const safeTarget = {
  mode: "test",
  host: "127.0.0.1",
  database: "lingo_isolated_test",
  expectedTestHost: "127.0.0.1",
  expectedTestDatabase: "lingo_isolated_test",
  productionHost: "db.production.example",
  productionDatabase: "lingo_live",
};

test("accepts an explicitly identified test database distinct from production", () => {
  assert.doesNotThrow(() => assertSafeTestDatabaseTarget(safeTarget));
});

test("rejects an unmarked or incomplete database target", () => {
  assert.throws(() => assertSafeTestDatabaseTarget({ ...safeTarget, mode: undefined }), /unverified test target/);
  assert.throws(() => assertSafeTestDatabaseTarget({ ...safeTarget, productionDatabase: undefined }), /unverified test target/);
  assert.throws(() => assertSafeTestDatabaseTarget({ ...safeTarget, mode: "production" }), /must be test/);
});

test("rejects a target that does not exactly match the declared test database", () => {
  assert.throws(() => assertSafeTestDatabaseTarget({ ...safeTarget, database: "lingo_live" }), /does not match/);
  assert.throws(() => assertSafeTestDatabaseTarget({ ...safeTarget, host: "db.production.example" }), /does not match/);
});

test("rejects production even if production identifiers are accidentally declared as the test target", () => {
  const productionAsTest = {
    ...safeTarget,
    host: safeTarget.productionHost,
    database: safeTarget.productionDatabase,
    expectedTestHost: safeTarget.productionHost,
    expectedTestDatabase: safeTarget.productionDatabase,
  };
  assert.throws(() => assertSafeTestDatabaseTarget(productionAsTest), /production database/);
});

test("rejects the production database name even when the host is an alias", () => {
  assert.throws(() => assertSafeTestDatabaseTarget({
    ...safeTarget, database: safeTarget.productionDatabase, expectedTestDatabase: safeTarget.productionDatabase,
  }), /production database/);
});
