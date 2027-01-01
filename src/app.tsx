import { useState, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Bookmark,
  Library,
  Columns2,
  ArrowUpRight,
  MapPin,
  Clock3,
  ChevronRight,
  Download,
  PenLine,
  Orbit,
  X,
} from "lucide-react";
import {
  division,
  sign,
  mansion,
  angle,
  bodies,
  signs,
  normalize,
} from "./chart";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/newsreader/latin-400.css";
import "./styles.css";
type Row = [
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
type Item = [string, string, string, number, boolean, string];
type Start = { featured: Row[]; first: Row; total: number };
const format = (n: number) => n.toLocaleString("en-US");
const job = (v: string) => v.replaceAll("-", " ").replaceAll("+", " · ");
const centers = [
  [150, 75],
  [75, 26],
  [26, 75],
  [75, 150],
  [26, 225],
  [75, 274],
  [150, 225],
  [225, 274],
  [274, 225],
  [225, 150],
  [274, 75],
  [225, 26],
];
const grid = [
  [1, 0],
  [2, 0],
  [3, 0],
  [3, 1],
  [3, 2],
  [3, 3],
  [2, 3],
  [1, 3],
  [0, 3],
  [0, 2],
  [0, 1],
  [0, 0],
];
const short = ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa", "Ra", "Ke", "As"];
function Chart({ row, d, south }: { row: Row; d: number; south: boolean }) {
  const pos = (row.slice(9) as (number | null)[]).map((x) =>
    x == null ? null : division(x, d),
  );
  const asc = pos[9];
  if (pos[0] == null)
    return (
      <p className="notice">
        No usable Universal Time. Planetary positions are unavailable.
      </p>
    );
  return (
    <>
      <div className="visual">
        <svg
          viewBox="-4 -4 308 308"
          role="img"
          aria-label={"D" + d + " chart of " + row[1]}
        >
          <g stroke="var(--line)" strokeWidth="1" fill="none">
            <rect x="0" y="0" width="300" height="300" rx="3" />
            {south ? (
              <path d="M75 0V300M225 0V300M0 75H300M0 225H300M150 0V75M150 225V300M0 150H75M225 150H300" />
            ) : (
              <path d="M0 0L300 300M0 300L300 0M150 0L300 150L150 300L0 150Z" />
            )}
          </g>
          {south && (
            <text x="150" y="160" fontSize="24" fill="var(--gold)">
              D{d}
            </text>
          )}
          {centers.map(([cx, cy], i) => {
            const a = south ? i : (i + (asc == null ? 0 : sign(asc))) % 12;
            const x = south ? grid[i][0] * 75 + 37.5 : cx,
              y = south ? grid[i][1] * 75 + 37.5 : cy;
            const ps = pos.flatMap((v, j) =>
              v != null && sign(v) === a ? [short[j]] : [],
            );
            const lines = Array.from(
              { length: Math.ceil(ps.length / 3) },
              (_, j) => ps.slice(3 * j, 3 * j + 3).join(" "),
            );
            return (
              <g key={i} transform={"translate(" + x + "," + y + ")"}>
                <text y={4 - lines.length * 6} fill="var(--gold)" fontSize="10">
                  {signs[a].slice(0, 3).toUpperCase()}
                </text>
                {lines.map((l, j) => (
                  <text
                    key={j}
                    y={18 - lines.length * 6 + 13 * j}
                    fontSize={lines.length > 1 ? 10 : 12}
                    fill="var(--ink)"
                  >
                    {l}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
        <small>
          {asc == null
            ? "Signs only · Ascendant unavailable"
            : south
              ? "Fixed signs · As marks the ascendant"
              : "First house at top · Counterclockwise"}
        </small>
      </div>
      <div className="positions">
        <div className="tr head">
          <span>Body</span>
          <span>Sign</span>
          <span>Degree</span>
        </div>
        {pos.map((v, i) =>
          v == null ? null : (
            <div key={i} className="tr">
              <span>{bodies[i]}</span>
              <span>{signs[sign(v)]}</span>
              <span>{angle(v)}</span>
            </div>
          ),
        )}
      </div>
    </>
  );
}
function get<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}
async function load<T>(key: string): Promise<T> {
  const res = await fetch("./data/" + key + ".json");
  if (!res.ok) throw Error("Data unavailable");
  return res.json();
}
function App({ start }: { start: Start }) {
  const [current, set] = useState(start.featured[0] ?? start.first),
    [q, query] = useState(""),
    [tab, mode] = useState("Library"),
    [category, filter] = useState(start.featured.length ? "Featured" : "All");
  const [second, pair] = useState<Row | null>(null),
    [d, divide] = useState(1),
    [south, style] = useState(false),
    [index, setIndex] = useState<Item[] | null>(null);
  const [saved, save] = useState<Row[]>(() => get("aa-faves", [])),
    [notes, write] = useState<Record<string, string>>(() =>
      get("aa-notes", {}),
    ),
    [error, fail] = useState(""),
    [limit, more] = useState(40);
  const compare = tab === "Compare";
  useEffect(() => {
    if (category !== "Featured" && category !== "AA" && index === null)
      load<Item[]>("search")
        .then(setIndex)
        .catch(() => fail("Could not load the index. Refresh to retry."));
  }, [category]);
  useEffect(() => {
    try {
      localStorage.setItem("aa-faves", JSON.stringify(saved));
      localStorage.setItem("aa-notes", JSON.stringify(notes));
    } catch {
      fail("Browser storage unavailable. Export before leaving.");
    }
  }, [saved, notes]);
  const results = useMemo(() => {
    const term = normalize(q.trim()),
      matches = (v: string) => !term || normalize(v).includes(term);
    const list = tab === "Saved" ? saved : start.featured;
    const out = list
      .filter(
        (r) =>
          matches([r[1], r[2], r[5]].join(" ")) &&
          (tab === "Saved" || category !== "AA" || r[6] === "AA"),
      )
      .map((row) => ({
        name: row[1],
        occ: row[2],
        rating: row[6],
        row,
        chunk: "",
        slot: 0,
      }));
    if (tab !== "Saved" && !["Featured", "AA"].includes(category))
      index?.forEach(([name, occ, place, sport, positions, chunk], i) => {
        if (
          (category !== "Sports" || sport) &&
          (category !== "Timed" || positions) &&
          matches(name + " " + job(occ) + " " + place)
        )
          out.push({
            name,
            occ,
            rating: null,
            row: null as unknown as Row,
            chunk,
            slot: i % 250,
          });
      });
    return out;
  }, [category, index, tab, q, saved]);
  function select(row: Row) {
    if (compare) {
      if (row[0] !== current[0]) pair(row);
    } else {
      set(row);
      pair(null);
    }
  }
  function backup() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ saved, notes }, null, 2)], {
        type: "application/json",
      }),
    );
    a.download = "astroacademia-notes.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  return (
    <>
      <header>
        <div className="top">
          <div className="brand">
            <Orbit size={29} />
            AstroAcademia
          </div>
          <nav>
            <a href="./">Workspace</a>
            {[Library, Columns2, Bookmark].map((Icon, i) => {
              const label = ["Library", "Compare", "Saved"][i];
              return (
                <button
                  key={label}
                  className={tab === label ? "active" : ""}
                  onClick={() => {
                    mode(label);
                    query("");
                    more(40);
                  }}
                >
                  <Icon size={16} />
                  {label}
                </button>
              );
            })}
          </nav>
          <button onClick={backup} title="Export saved charts and notes">
            <Download size={16} />
            Export
          </button>
        </div>
      </header>
      <main>
        <aside>
          <div className="eyebrow">
            {tab === "Saved"
              ? "Saved charts"
              : format(start.total) + " records"}
          </div>
          <div className="search">
            <Search size={17} />
            <input
              aria-label="Search"
              placeholder="Name, sport or city"
              value={q}
              onChange={(e) => {
                query(e.target.value);
                more(40);
                if (category === "Featured" && e.target.value) filter("All");
              }}
            />
            {q && (
              <button aria-label="Clear search" onClick={() => query("")}>
                <X size={15} />
              </button>
            )}
          </div>
          {tab !== "Saved" && (
            <div className="filters">
              {(start.featured.length
                ? ["Featured", "AA", "Sports", "Timed", "All"]
                : ["All", "Sports", "Timed"]
              ).map((c) => (
                <button
                  key={c}
                  className={category === c ? "active" : ""}
                  onClick={() => {
                    filter(c);
                    more(40);
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          <small>
            {compare
              ? "Choose a second chart"
              : format(results.length) + " matches"}
            {!index && !["Featured", "AA"].includes(category) && tab !== "Saved"
              ? " · Loading…"
              : ""}
          </small>
          <div className="scroll" key={category + q + tab}>
            {results
              .slice(0, limit)
              .map(({ name, occ, rating, row, chunk, slot }, i) => (
                <button
                  className={
                    "person " +
                    ((compare ? second : current)?.[1] === name ? "chosen" : "")
                  }
                  key={i}
                  onClick={async () => {
                    try {
                      select(row ?? (await load<Row[]>(chunk))[slot]);
                    } catch {
                      fail("Chart unavailable. Retry your selection.");
                    }
                  }}
                >
                  <span>
                    <b>{name}</b>
                    <small>{job(occ)}</small>
                  </span>
                  {rating && <em>{rating}</em>}
                  <ChevronRight size={15} />
                </button>
              ))}
            {!results.length && (
              <p>
                {tab === "Saved" && !saved.length
                  ? "Bookmark a chart to keep it here."
                  : "No matching records."}
              </p>
            )}
            {results.length > limit && (
              <button onClick={() => more(limit + 40)}>Show more</button>
            )}
          </div>
        </aside>
        <section>
          {error && <p role="alert">{error}</p>}
          <div className="controls">
            <div className="tabs">
              {[1, 9, 10].map((n) => (
                <button
                  key={n}
                  className={d === n ? "active" : ""}
                  onClick={() => divide(n)}
                >
                  D{n} · {n === 1 ? "Rashi" : n === 9 ? "Navamsa" : "Dasamsa"}
                </button>
              ))}
            </div>
            <select
              value={+south}
              onChange={(e) => style(!!+e.target.value)}
              aria-label="Chart style"
            >
              <option value={0}>North Indian</option>
              <option value={1}>South Indian</option>
            </select>
          </div>
          <div className={compare ? "dual" : ""}>
            {(compare ? [current, second] : [current]).map((r, i) => {
              if (!r)
                return (
                  <article key="empty">
                    <h2>Compare charts</h2>
                    <p>Pick another person from the library.</p>
                  </article>
                );
              const fav = saved.some((a) => a[0] === r[0]);
              return (
                <article key={r[0]}>
                  <div className="identity">
                    <div>
                      <div className="eyebrow">
                        {job(r[2])} ·{" "}
                        {r[6] ? "Rodden " + r[6] : "OGDB · Unrated"}
                      </div>
                      <h1>{r[1]}</h1>
                    </div>
                    <button
                      aria-label={fav ? "Remove bookmark" : "Bookmark"}
                      onClick={() =>
                        save(
                          fav
                            ? saved.filter((a) => a[0] !== r[0])
                            : [...saved, r],
                        )
                      }
                    >
                      <Bookmark
                        size={21}
                        fill={fav ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                  <div className="meta">
                    {r[9] != null && (
                      <a
                        href="./"
                        onClick={() =>
                          sessionStorage.setItem(
                            "astro.open",
                            JSON.stringify(r),
                          )
                        }
                      >
                        Read chart ↗
                      </a>
                    )}
                    <span>
                      <Clock3 size={14} />
                      {r[3] || r[4] || "Unknown date"}{" "}
                      {r[3] ? "local" : r[4] ? "UT" : ""}
                    </span>
                    <span>
                      <MapPin size={14} />
                      {r[5] || "Unknown place"}
                    </span>
                    <a href={r[7]} target="_blank" rel="noreferrer">
                      Source <ArrowUpRight size={14} />
                    </a>
                  </div>
                  {r[6] === "C" && (
                    <p>Uncertain birth time. Avoid precise timing studies.</p>
                  )}
                  <div className="panel">
                    <Chart row={r} d={d} south={south} />
                  </div>
                  <div className="caption">
                    Lahiri sidereal{" "}
                    {r[10] != null ? " · Natal Moon in " + mansion(r[10]) : ""}{" "}
                    · UT {r[4] ?? "unavailable"}
                  </div>
                  <details>
                    <summary>
                      <PenLine size={15} /> Research notes{" "}
                      {notes[r[0]] ? "•" : ""}
                    </summary>
                    <textarea
                      aria-label="Notes"
                      placeholder="Observations saved on this device"
                      value={notes[r[0]] ?? ""}
                      onChange={(e) =>
                        write({ ...notes, [r[0]]: e.target.value })
                      }
                    />
                  </details>
                </article>
              );
            })}
          </div>
          <footer>
            Birth times may be rounded. AA indicates record-based evidence.
            Saved charts and notes stay in this browser.{" "}
            <a href="https://opengauquelin.org/downloads">
              Open Gauquelin Database
            </a>{" "}
            · normalized records and derived positions under{" "}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/">
              CC BY-SA 4.0
            </a>
            .{" "}
            {start.featured.length
              ? "Featured records from Astro-Databank for private research."
              : ""}
          </footer>
        </section>
      </main>
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
load<Start>("start")
  .then((start) => root.render(<App start={start} />))
  .catch(() =>
    root.render(
      <p>Data unavailable. Check that the atlas was prepared, then reload.</p>,
    ),
  );
