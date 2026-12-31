import test from "node:test";
import assert from "node:assert/strict";
import { assertSafeDatabaseTarget } from "../src/lib/server/database-safety.ts";

const target = {
  mode: "test", host: "127.0.0.1", database: "lingo_isolated_test",
  expectedTestHost: "127.0.0.1", expectedTestDatabase: "lingo_isolated_test",
  productionHost: "db.production.example", productionDatabase: "lingo_live",
};

test("production builds still enforce safety when run in test mode", () => {
  assert.doesNotThrow(() => assertSafeDatabaseTarget({ ...target, runtime: "production" }));
  assert.throws(() => assertSafeDatabaseTarget({ ...target, runtime: "production", expectedTestHost: undefined }), /unverified test target/);
});

test("production mode requires an explicitly matching target and production runtime", () => {
  const prod = { ...target, mode: "production", host: target.productionHost, database: target.productionDatabase };
  assert.doesNotThrow(() => assertSafeDatabaseTarget({ ...prod, runtime: "production" }));
  assert.throws(() => assertSafeDatabaseTarget({ ...prod, runtime: "development" }), /production runtime/);
  assert.throws(() => assertSafeDatabaseTarget({ ...prod, runtime: "production", database: "wrong" }), /declared production database/);
  assert.throws(() => assertSafeDatabaseTarget({ ...prod, runtime: "production", mode: undefined }), /unverified test target/);
});
