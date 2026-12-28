import init, {
  compute_natal_chart,
  compute_shadbala,
  compute_ashtakavarga,
} from "vedaksha-wasm";
import { bodies, sign } from "./chart.ts";
import { mod, dif, day, type Geo } from "./model.ts";
export { init };
export function sky(time: number, geo?: Geo) {
  const d = new Date(Math.floor(time / 1000) * 1000);
  const chart = JSON.parse(
    compute_natal_chart(
      JSON.stringify({
        year: d.getUTCFullYear(),
        month: d.getUTCMonth() + 1,
        day: d.getUTCDate(),
        hour: d.getUTCHours(),
        minute: d.getUTCMinutes(),
        second: d.getUTCSeconds(),
        latitude: geo?.[0] ?? 0,
        longitude: geo?.[1] ?? 0,
        ayanamsha: "IndianOfficial",
        house_system: "WholeSign",
      }),
    ),
  );
  const ps = [0, 1, 4, 2, 5, 3, 6, 7].map((i) => chart.planets[i]);
  const x = ps.map((p) => Number(p.longitude)),
    speed = ps.map((p) => Number(p.speed));
  x.push((x[7] + 180) % 360);
  speed.push(speed[7]);
  if (geo) x.push(chart.houses.asc);
  return { x, speed };
}
export function bindus(x: number[]) {
  const inp = Object.fromEntries(
    [...bodies.slice(0, 7), "Lagna"].map((name, i) => [
      name.toLowerCase(),
      sign(x[i === 7 ? 9 : i]),
    ]),
  );
  const data = JSON.parse(compute_ashtakavarga(JSON.stringify(inp)));
  return [
    data.sarvashtakavarga,
    ...data.tables.map((t: any) => t.bindus),
  ] as number[][];
}
export function strength(t: number, g: Geo) {
  const r = JSON.parse(
    compute_shadbala(
      JSON.stringify({
        julian_day: t / day + 2440587.5,
        latitude: g[0],
        longitude: g[1],
        tz_offset_minutes: Math.round(g[2]),
        ayanamsha: "IndianOfficial",
        house_system: "Placidus",
      }),
    ),
  );
  return r.planets.map((p: any) => [
    p.planet,
    p.sthana.total,
    p.dig_bala,
    p.kala.total,
    p.cheshta_bala,
    p.naisargika_bala,
    p.drik_bala,
    p.total,
  ]) as [string, ...number[]][];
}
// Find a bracket then bisect to the first whole second on the new side.
export async function crossing(
  t: number,
  body: number,
  target: number | null,
  geo?: Geo,
  stop = () => false,
) {
  const step =
    body === 9
      ? 60000
      : body === 1
        ? day / 8
        : body === 3 || body === 5
          ? day / 2
          : body === 0
            ? day
            : day * 2;
  const span =
    body === 9
      ? day
      : body === 1
        ? 40 * day
        : body === 0
          ? 370 * day
          : body === 2
            ? 810 * day
            : body < 6
              ? 520 * day
              : body === 6
                ? 11000 * day
                : 7000 * day;
  const value = (m: number) => sky(m, geo).x[body];
  let a = Math.ceil(t / 1000) * 1000,
    prev = value(a);
  const next = (x: number, y: number) =>
    target === null
      ? Math.floor((x * 108) / 360) !== Math.floor((y * 108) / 360)
      : Math.abs(dif(x, target) - dif(y, target)) < 180 &&
        (dif(x, target) < 0 !== dif(y, target) < 0 ||
          Math.abs(dif(y, target)) < 1e-9);
  for (let j = 0; a < t + span; j++) {
    if (j % 10 === 0) {
      await new Promise((r) => setTimeout(r, 0));
      if (stop()) return null;
    }
    let b = a + step,
      cur = value(b);
    if (next(prev, cur)) {
      while (b - a > 1000) {
        const mid = Math.floor((a + b) / 2000) * 1000;
        const x = value(mid);
        if (next(prev, x)) b = mid;
        else {
          a = mid;
          prev = x;
        }
      }
      return b;
    }
    a = b;
    prev = cur;
  }
  return null;
}
