import { useEffect, useState } from "react";
import { type Row, positionKey, type Start, short } from "./model";
import { signs, normalize } from "./chart";

import { Search } from "lucide-react";
export function saved<T>(k: string, base: T): T {
  try {
    return JSON.parse(localStorage.getItem("study." + k) || "null") ?? base;
  } catch {
    return base;
  }
}
export function store(k: string, data: any) {
  try {
    localStorage.setItem("study." + k, JSON.stringify(data));
    return true;
  } catch {
    alert("Browser storage unavailable. Save a copy before leaving.");
    return false;
  }
}
export type Note = {
  id: string;
  kind: string;
  created: string;
  date: string;
  title: string;
  reason: string;
  confidence: number;
  outcome: string;
  source: string;
  blind: boolean;
  shift: number;
  key: number;
  star: number;
  years: string;
};
type Index = [string, string, string, number, boolean, string, string];
let cache: Promise<Index[]> | undefined;
export async function get<T>(name: string): Promise<T> {
  const res = await fetch("./data/" + name + ".json");
  if (!res.ok) throw Error("data");
  return res.json();
}

function loadIndex() {
  return (cache ??= get<Index[]>("search").catch((error) => {
    cache = undefined;
    throw error;
  }));
}
export async function randomHistorical(current: string) {
  const ix = await loadIndex();
  const timed = ix.flatMap((r, i) => (r[4] ? [i] : []));
  if (!timed.length) throw Error("No timed charts");
  const start = Math.floor(Math.random() * timed.length);
  for (const offset of [0, 1]) {
    const i = timed[(start + offset) % timed.length];
    const row = (await get<Row[]>(ix[i][5]))[i % 250];
    if (row[0] !== current) return row;
  }
  throw Error("No other chart");
}
export function Finder({
  start,
  x,
  open,
}: {
  start: Start;
  x: number[];
  open: (r: Row) => void;
}) {
  const [q, set] = useState(""),
    [ix, fill] = useState<Index[] | null>(null),
    [error, fail] = useState(""),
    [filters, filter] = useState<number[]>([]),
    [count, more] = useState(30);
  const [aa, rated] = useState(false);

  useEffect(() => {
    if (!start.featured.length) index();
  }, [start]);
  function index() {
    loadIndex()
      .then((rows) => {
        fill(rows);
        fail("");
      })
      .catch(() => fail("Index unavailable. Try again."));
  }
  const term = normalize(q.trim());
  const match = (key: string) =>
    filters.every((i) => key[i] === positionKey(x)[i]);
  const choices = start.featured.filter(
    (r) =>
      (!aa || r[6] === "AA") &&
      match(positionKey(r.slice(9) as number[])) &&
      normalize([r[1], r[2], r[5]].join(" ")).includes(term),
  );
  const results: number[] = [];
  if (!aa && ix)
    ix.forEach(([name, job, place, , timed, , key], i) => {
      if (
        timed &&
        match(key) &&
        (!term || normalize([name, job, place].join(" ")).includes(term))
      )
        results.push(i);
    });
  async function pick(i: number) {
    try {
      if (ix) open((await get<Row[]>(ix[i][5]))[i % 250]);
    } catch {
      fail("Cannot load chart. Please try again.");
    }
  }
  return (
    <>
      <h2>Find a chart</h2>
      <label className="search">
        <Search />
        <input
          autoFocus
          placeholder="Name, city or profession"
          value={q}
          onChange={(e) => {
            set(e.target.value);
            index();
            more(30);
          }}
        />
      </label>
      <p>Filter by matching D1 placements. Select one or more planets.</p>
      <div className="line wrap">
        {x.slice(0, 9).map((v, i) => (
          <button
            key={i}
            className={filters.includes(i) ? "on" : ""}
            onClick={() => {
              index();
              filter(
                filters.includes(i)
                  ? filters.filter((j) => i !== j)
                  : [...filters, i],
              );
            }}
          >
            {short[i]} · {signs[Math.floor(v / 30)]}
          </button>
        ))}
      </div>
      <div className="line options">
        {start.featured.length > 0 && (
          <button className={aa ? "on" : ""} onClick={() => rated(!aa)}>
            AA only
          </button>
        )}
        {!ix && <button onClick={index}>Include historical charts</button>}
        <small>{choices.length + results.length} matches</small>
      </div>
      {error}
      <div className="findlist">
        {choices.map((r) => (
          <button key={r[0]} onClick={() => open(r)}>
            {r[1]}
            <small>
              {r[2]} · {r[6]}
            </small>
          </button>
        ))}
        {ix &&
          results.slice(0, count).map((i) => (
            <button key={i} onClick={() => pick(i)}>
              {ix[i][0]}
              <small>
                {ix[i][1]} · {ix[i][2]}
              </small>
            </button>
          ))}
        {results.length > count && (
          <button onClick={() => more(count + 40)}>More results</button>
        )}
      </div>
    </>
  );
}
