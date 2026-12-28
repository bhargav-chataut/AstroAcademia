import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { init, sky, strength, bindus, crossing } from "../src/sky.ts";
import { division, sign } from "../src/chart.ts";
import {
  activePath,
  day,
  year,
  timeline,
  dif,
  wheel,
  positionKey,
} from "../src/model.ts";
await init({
  module_or_path: readFileSync(
    "node_modules/vedaksha-wasm/vedaksha_wasm_bg.wasm",
  ),
});
const t = Date.UTC(2000, 0, 1, 12),
  g: [number, number, number] = [28.6, 77.2, 330];
const { x } = sky(t, g);
test("Shadbala components sum and SAV includes 337 points", () => {
  assert.equal(
    bindus(x)[0].reduce((a, b) => a + b, 0),
    337,
  );
  const rows = strength(t, g);
  assert.equal(rows.length, 7);
  for (const [_, ...v] of rows)
    assert.ok(
      Math.abs(v.slice(0, 6).reduce((a, b) => a + b, 0) - v[6]) < 0.0001,
    );
});
test("Dasha intervals nest including a partly elapsed birth period", () => {
  for (const n of [0, 1, 60, 105, 160]) {
    const p = activePath(t, 284.69, t + year * n);
    assert.equal(p.length, 5);
    for (let i = 1; i < 5; i++) {
      assert.ok(p[i].from >= p[i - 1].from - 1 && p[i].to <= p[i - 1].to + 1);
    }
  }
  assert.equal(timeline("Yogini", t, 0, t)[0].lord, "Bhramari · Mars");
  const p = timeline("Kaal Chakra", t, 5, t)[0];
  assert.equal(p.lord, "Virgo");
  assert.equal((p.to - t) / year, 7.5);
});
test("D30 unequal arcs, all divisions stay inside the zodiac", () => {
  assert.equal(sign(division(5, 30)), 10);
  assert.equal(sign(division(35, 30)), 5);
  for (const n of [1, 3, 4, 7, 9, 10, 12, 24, 30, 60])
    for (let i = 0; i < 3600; i++)
      assert.ok(division(i / 10, n) >= 0 && division(i / 10, n) < 360);
});
test("Numerical boundary searches", async () => {
  let z = await crossing(t, 9, null, g);
  assert.ok(z && z > t && z < t + day);
  assert.notEqual(
    Math.floor(sky(z - 1000, g).x[9] * 0.3),
    Math.floor(sky(z, g).x[9] * 0.3),
  );
  z = await crossing(t, 1, (x[1] + 2) % 360, g);
  assert.ok(z);
  assert.ok(Math.abs(dif(sky(z).x[1], (x[1] + 2) % 360)) < 0.0003);
});
test("Kaal Chakra cyclic continuation for every pada", () => {
  for (let j = 0; j < 108; j++) {
    const list = timeline(
      "Kaal Chakra",
      t,
      ((j + 0.85) * 360) / 108,
      t + 113 * year,
    );
    assert.ok(list[0].from <= t);
    assert.ok(list.at(-1)!.to >= t + 121 * year);
    list.slice(1).forEach((v, i) => assert.equal(list[i].to, v.from));
  }
});
