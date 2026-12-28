import { test } from "node:test";
import assert from "node:assert/strict";
import { division, mansion, normalize } from "../src/chart.ts";
test("Navamsa boundaries", () => {
  assert.equal(division(30, 9), 270);
  assert.equal(division(60, 9), 180);
  assert.equal(division(90, 9), 90);
});
test("Dasamsa odd and even signs", () => {
  assert.equal(division(3, 10), 30);
  assert.equal(division(30, 10), 270);
  assert.equal(division(39, 10), 0);
});
test("Mansions and accents", () => {
  assert.equal(mansion(0), "Ashwini");
  assert.equal(mansion(359.9), "Revati");
  assert.equal(normalize("Mbappé"), "mbappe");
});
