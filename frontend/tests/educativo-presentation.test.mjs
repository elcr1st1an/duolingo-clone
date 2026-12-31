import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { clampPercent, countAt, localMediaPath } from "../src/components/features/educativo/presentation.ts";

test("progress stays within 0–100 even for invalid values", () => {
  assert.equal(clampPercent(-20), 0);
  assert.equal(clampPercent(145), 100);
  assert.equal(clampPercent(NaN), 0);
  assert.equal(clampPercent(56.3), 56.3);
});

test("animated counter reaches the exact target without overshooting", () => {
  assert.equal(countAt(3, 10, 0), 3);
  assert.equal(countAt(3, 10, 1), 10);
  assert.equal(countAt(10, 3, 1.2), 3);
  assert.ok(countAt(0, 10, 0.5) > 0 && countAt(0, 10, 0.5) < 10);
});

test("visual activities accept approved same-origin media only", () => {
  assert.equal(localMediaPath("/educativo/diagramas/for.svg"), "/educativo/diagramas/for.svg");
  for (const bad of ["https://other.example/file.svg", "//other.example/file.svg", "/\\other.example/file.svg", "/educativo/../private.svg", "/educativo/%2e%2e/private.svg", "data:image/svg+xml,xxx", "/educativo/evil.svg?code=1"]) {
    assert.equal(localMediaPath(bad), undefined);
  }
});

test("the already integrated feedback sounds remain available", () => {
  for (const name of ["correct.wav", "incorrect.wav"]) {
    const bytes = readFileSync(new URL("../public/sounds/" + name, import.meta.url));
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WAVE");
  }
});
