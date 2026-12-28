import { bodies, signs, sign, division } from "./chart.ts";
export type Row = [
  string,
  string,
  string,
  string | null,
  string | null,
  string,
  string | null,
  string,
  number,
  ...(number | null)[],
];
export type Geo = [number, number, number];
export type Start = {
  geo: Record<string, Geo>;
  featured: Row[];
  first: Row;
  total: number;
};
export const short = [
  "Su",
  "Mo",
  "Ma",
  "Me",
  "Ju",
  "Ve",
  "Sa",
  "Ra",
  "Ke",
  "As",
];
export const names: Record<number, string> = {
  1: "Rashi",
  3: "Drekkana",
  4: "Chaturthamsa",
  7: "Saptamsa",
  9: "Navamsa",
  10: "Dasamsa",
  12: "Dwadasamsa",
  24: "Siddhamsa",
  30: "Trimsamsa",
  60: "Shashtiamsa",
};
export const lords = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4],
  exalt = [0, 1, 9, 5, 3, 11, 6],
  vim = [8, 5, 0, 1, 2, 7, 4, 6, 3];
export const mod = (x: number, n = 12) => ((x % n) + n) % n;
export const dif = (x: number, y: number) => mod(x - y + 180, 360) - 180;
export const nak = (x: number) => Math.floor((x * 27) / 360),
  pada = (x: number) => (Math.floor((x * 108) / 360) % 4) + 1;
export function aspects(i: number, s: number) {
  return (
    i === 2
      ? [3, 6, 7]
      : i === 4
        ? [4, 6, 8]
        : i === 6
          ? [2, 6, 9]
          : i < 7
            ? [6]
            : []
  ).map((k) => (s + k) % 12);
}
export function status(pos: number[], speed: number[], i: number) {
  const s = sign(pos[i]),
    r = lords[s],
    retro = speed[i] < 0;
  const orb = [0, 0, 17, retro ? 12 : 14, 11, retro ? 8 : 10, 15][i];
  return [
    retro && "Retrograde",
    orb > 0 && Math.abs(dif(pos[0], pos[i])) <= orb && "Combust",
    exalt[i] === s && "Exalted",
    exalt[i] === (s + 6) % 12 && "Debilitated",
    r === i && "Own sign",
    r !== i && lords[sign(pos[r])] === i && "Exchange with " + bodies[r],
  ].filter(Boolean) as string[];
}
export function starChain(pos: number[], i: number) {
  let seen: number[] = [];
  while (!seen.includes(i)) {
    seen.push(i);
    i = vim[nak(pos[i]) % 9];
  }
  return [...seen, i].map((j) => bodies[j]).join(" → ");
}
export const tara = [
  "Janma",
  "Sampat",
  "Vipat",
  "Kshema",
  "Pratyak",
  "Sadhana",
  "Naidhana",
  "Mitra",
  "Paramamitra",
];
export function pushkara(x: number) {
  const type = sign(x) % 4,
    nav = Math.floor(((x % 30) * 9) / 30) + 1;
  return [
    [
      [7, 9],
      [3, 5],
      [6, 8],
      [1, 3],
    ][type].includes(nav) && "PN",
    Math.abs((x % 30) - [21, 14, 24, 7][type]) <= 0.5 && "PB",
  ]
    .filter(Boolean)
    .join(" · ");
}
export const day = 86400000,
  year = 365.25 * day;
export const utc = (s: string) => Date.parse(s.replace(" ", "T") + "Z");
export const iso = (t: number) => new Date(t).toISOString().slice(0, 19);
export const stamp = (t: number) => iso(t).replace("T", " ");
export function age(b: number, t: number) {
  if (t < b) return "Before birth";
  const start = new Date(b),
    end = new Date(t);
  let y = end.getUTCFullYear() - start.getUTCFullYear();
  start.setUTCFullYear(start.getUTCFullYear() + y);
  if (+start > t) {
    start.setUTCFullYear(start.getUTCFullYear() - 1);
    y--;
  }
  return y + "y " + Math.floor((t - +start) / day) + "d";
}
export type Period = { lord: string; from: number; to: number; idx: number };
const durations = [7, 20, 6, 10, 7, 18, 16, 19, 17];
const yogini = [
  "Mangala · Moon",
  "Pingala · Sun",
  "Dhanya · Jupiter",
  "Bhramari · Mars",
  "Bhadrika · Mercury",
  "Ulka · Saturn",
  "Siddha · Venus",
  "Sankata · Rahu",
];
export function wheel(x: number) {
  const group = [0, 1, 0, 2, 3, 2][nak(x) % 6];
  const rows = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8],
    [9, 10, 11, 7, 6, 5, 3, 4, 2],
    [1, 0, 11, 10, 9, 8, 0, 1, 2],
    [3, 4, 5, 6, 7, 8, 9, 10, 11],
    [7, 6, 5, 3, 4, 2, 1, 0, 11],
    [10, 9, 8, 0, 1, 2, 3, 4, 5],
    [6, 7, 8, 9, 10, 11, 7, 6, 5],
    [3, 4, 2, 1, 0, 11, 10, 9, 8],
  ];
  const k = pada(x) - 1;
  return group < 2
    ? rows[group * 4 + k]
    : rows[(group === 2 ? 7 : 3) - k].slice().reverse();
}
export function timeline(
  system: string,
  b: number,
  x: number,
  anchor: number,
  parent?: Period,
) {
  const out: Period[] = [];
  const add = (lord: string, from: number, to: number, idx: number) => {
    if (to > b) out.push({ lord, from, to, idx });
  };
  if (system === "Kaal Chakra") {
    const seq = wheel(x),
      length = seq.map((i) => [7, 16, 9, 21, 5, 9, 16, 7, 10, 4, 4, 10][i]);
    let t =
      b - (((x * 108) / 360) % 1) * year * length.reduce((a, b) => a + b, 0);
    while (t < Math.max(b + 121 * year, anchor + 10 * year) && out.length < 180)
      seq.forEach((s, i) => {
        let next = t + year * length[i];
        add(signs[s], t, next, i);
        t = next;
      });
    return out;
  }
  const yog = system === "Yogini",
    years = yog ? [1, 2, 3, 4, 5, 6, 7, 8] : durations,
    n = years.length;
  const first = parent?.idx ?? (yog ? (nak(x) + 3) % 8 : nak(x) % 9);
  const unit = parent ? (parent.to - parent.from) / 120 : year;
  let t = parent?.from ?? b - (((x * 27) / 360) % 1) * unit * years[first];
  for (
    let j = 0;
    parent
      ? j < n
      : t < Math.max(b + 121 * year, anchor + 10 * year) && j < 500;
    j++
  ) {
    const i = (j + first) % n,
      next = t + years[i] * unit;
    add(yog ? yogini[i] : bodies[vim[i]], t, next, i);
    t = next;
  }
  return out;
}
export function activePath(b: number, x: number, t: number) {
  const path: Period[] = [];
  for (let i = 0; i < 5; i++) {
    const p = timeline("Vimshottari", b, x, t, path.at(-1)).find(
      (v) => v.from <= t && v.to > t,
    );
    if (!p || t < b) break;
    path.push(p);
  }
  return path;
}
export function karakas(x: number[]) {
  const rank = x
    .slice(0, 7)
    .map((lon, i) => ({ i, d: lon % 30 }))
    .sort((a, b) => b.d - a.d);
  return rank.map((a) => a.i);
}
export function positionKey(x: number[]) {
  return x
    .slice(0, 9)
    .map((v) => sign(v).toString(12).toUpperCase())
    .join("");
}
