import { test } from "node:test";
import assert from "node:assert/strict";
import { measure } from "../src/circuit.js";
import { lessons } from "../src/lessons.js";
import { assets } from "../src/partPhotos.js";
import { statSync } from "node:fs";
test("Every stock project part has a local photograph", () => {
  for (const [id, p] of Object.entries(lessons)) {
    assert.equal(assets[id].length, p.parts.length);
    for (const key of assets[id]) {
      const src = key.endsWith(".webp")
        ? "parts/" + key
        : key.includes("-")
          ? "parts/" + key + ".jpg"
          : "boards/" + key + (key === "pi" ? ".png" : ".jpg");
      assert.ok(statSync("public/" + src).size > 500, src);
    }
  }
});
test("LED lab handles polarity, incomplete wiring, current limit and power state", () => {
  const wired = [
    [0, 2],
    [3, 4],
    [1, 5],
  ];
  const read = (links) => measure(links, 5, 330, 2, true);
  assert.equal(read(wired).ma.toFixed(1), "9.1");
  assert.equal(
    read([
      [0, 4],
      [5, 3],
      [2, 1],
    ]).status,
    "lit",
  );
  assert.equal(
    read([
      [0, 5],
      [4, 2],
      [3, 1],
    ]).status,
    "reverse",
  );
  assert.equal(read([[0, 1]]).status, "short");
  assert.equal(
    read([
      [0, 2],
      [3, 1],
    ]).status,
    "bypass",
  );
  assert.equal(read([]).status, "open");
  assert.equal(measure(wired, 5, 100, 2, true).status, "over");
  assert.equal(measure(wired, 5, 330, 2, false).status, "ready");
  assert.equal(measure(wired, 1.5, 330, 2, true).status, "low");
});
