import fs from "node:fs";
import { sky, init } from "../src/sky.ts";
import { utc, dif, positionKey, type Row, type Start } from "../src/model.ts";
import assert from "node:assert/strict";
await init({
  module_or_path: fs.readFileSync(
    "./node_modules/vedaksha-wasm/vedaksha_wasm_bg.wasm",
  ),
});
const read = (key: string) =>
  JSON.parse(fs.readFileSync("./dist/data/" + key + ".json", "utf-8"));
const start: Start = read("start");
function compare(r: Row) {
  const { x } = sky(utc(r[4]!), start.geo[r[0]]);
  const delta = x.map((v, i) => Math.abs(dif(r[9 + i]!, v)));
  assert.ok(delta.every(Number.isFinite));
  return Math.max(...delta);
}
const featured = start.featured.map(compare);
if (featured.length)
  console.log("Max featured delta in degrees", Math.max(...featured));
let count = 0,
  worst = 0,
  errors = 0,
  over = 0;
const lookup = read("search");
for (const key of new Set<string>(lookup.map((r: any) => r[5]))) {
  const rows: Row[] = read(key);
  for (const r of rows) {
    const match = lookup[count++];
    if (r[9] === null) continue;
    assert.equal(positionKey(r.slice(9) as number[]), match[6]);
    try {
      const d = compare(r);
      worst = Math.max(d, worst);
      if (d > 0.01) over++;
    } catch {
      errors++;
    }
  }
}
console.log({ count, worst, errors, over });
assert.equal(errors, 0);
assert.equal(count + featured.length, start.total);
assert.ok(featured.every((v) => v < 0.001));
