import { useState } from "react";
import {
  iso,
  nak,
  type Row,
  positionKey,
  stamp,
  type Start,
  short,
  year,
} from "./model";
import { stars, bodies, signs, normalize } from "./chart";
import { Table } from "./tools";
import { Search, ArrowDownToLine } from "lucide-react";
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
  function index() {
    if (!cache) cache = get<Index[]>("search");
    cache.then(fill).catch(() => {
      cache = undefined;
      fail("Index unavailable. Try again.");
    });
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
      <p>
        Match any combination of the current D1 placements. All selected
        placements must match.
      </p>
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
export function Journal({
  id,
  t,
  blind,
  shift,
  notes,
  update,
  x,
  b,
  jump,
}: {
  id: string;
  t: number;
  blind: boolean;
  shift: number;
  notes: Note[];
  update: (v: Note[]) => void;
  x: number[];
  b: number;
  jump: (t: number) => void;
}) {
  const [kind, change] = useState("Prediction"),
    [confidence, rate] = useState(70),
    [star, choose] = useState(nak(x[1])),
    [message, notify] = useState("");
  const mine = notes.filter((v) => v.id === id && v.kind !== "Technique"),
    tech = notes.filter((v) => v.kind === "Technique");
  const judged = mine.filter(
    (v) => ["Hit", "Miss"].includes(v.outcome) && v.source.trim(),
  );
  function record(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const val = (k: string) => String(f.get(k) ?? "").trim();
    if (!val("title") || !val("reason"))
      return notify("Enter both the observation and supporting details.");
    const years = val("years");
    if (
      years &&
      years.split(",").some((a) => !/^\d{1,3}$/.test(a.trim()) || +a > 150)
    )
      return notify("Enter whole ages from 0 to 150, separated by commas.");
    update([
      {
        id,
        kind,
        created: new Date().toISOString(),
        title: val("title"),
        date: val("date"),
        reason: val("reason"),
        confidence,
        outcome: "Pending",
        source: "",
        blind,
        shift,
        key: Date.now(),
        star,
        years,
      },
      ...notes,
    ]);
    e.currentTarget.reset();
    notify("Entry recorded on this device.");
  }
  function patch(item: Note, v: Partial<Note>) {
    update(notes.map((a) => (a.key === item.key ? { ...a, ...v } : a)));
  }
  function backup() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(notes, null, 2)], { type: "application/json" }),
    );
    a.download = "AstroAcademia-journal.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  return (
    <>
      <div className="line options">
        {["Prediction", "Event", "Technique"].map((k) => (
          <button
            key={k}
            className={k === kind ? "on" : ""}
            onClick={() => {
              change(k);
              notify("");
            }}
          >
            {k}
          </button>
        ))}
        {!blind && (
          <button onClick={backup}>
            <ArrowDownToLine />
            Export journal
          </button>
        )}
      </div>
      <form className="form" key={kind} onSubmit={record}>
        <label>
          {kind === "Prediction"
            ? "What do you expect?"
            : kind === "Event"
              ? "Documented event"
              : "Technique name"}
          <input required name="title" />
        </label>
        {kind !== "Technique" ? (
          <label>
            {kind === "Prediction" ? "Target date" : "Event date"}
            <input
              required
              type="date"
              name="date"
              defaultValue={iso(t).slice(0, 10)}
            />
          </label>
        ) : (
          <label>
            Applies to
            <select value={star} onChange={(e) => choose(+e.target.value)}>
              {stars.map((s, i) => (
                <option value={i} key={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          {kind === "Event"
            ? "Evidence or reference"
            : kind === "Technique"
              ? "Rule, source and worked example"
              : "Reasoning"}
          <textarea required name="reason" />
        </label>
        {kind === "Prediction" && (
          <label>
            Confidence · {confidence}%
            <input
              type="range"
              value={confidence}
              onChange={(e) => rate(+e.target.value)}
            />
          </label>
        )}
        {kind === "Technique" && (
          <label>
            Optional activation ages
            <input name="years" placeholder="e.g. 18, 27, 36" />
          </label>
        )}
        <button className="primary">Record {kind.toLowerCase()}</button>
        <small role="status">{message}</small>
      </form>
      {blind ? (
        <p>Earlier entries and outcome scoring are hidden until reveal.</p>
      ) : (
        <>
          <h3>
            {kind === "Technique"
              ? "Technique library"
              : kind === "Event"
                ? "Event timeline"
                : "Prediction log"}
          </h3>
          {kind === "Prediction" && (
            <p>
              {judged.length
                ? judged.filter((a) => a.outcome === "Hit").length +
                  " / " +
                  judged.length +
                  " correct with an evidence reference."
                : "No scored predictions yet."}{" "}
              Only hits and misses with a source count. Evidence is
              self-reviewed.
            </p>
          )}
          {(kind === "Technique"
            ? tech
            : mine
                .filter((a) => a.kind === kind)
                .sort((a, b) => a.date.localeCompare(b.date))
          ).map((a) => (
            <div className="entry" key={a.key}>
              <b>{a.title}</b>{" "}
              {a.date && (
                <button onClick={() => jump(Date.parse(a.date + "T12:00:00Z"))}>
                  {a.date} ↗
                </button>
              )}
              <p>{a.reason}</p>
              {kind === "Technique" ? (
                <>
                  <small>
                    {stars[a.star]} ·{" "}
                    {x
                      .flatMap((v, i) => (nak(v) === a.star ? [bodies[i]] : []))
                      .join(", ") || "No placements"}
                  </small>
                  {a.years &&
                    a.years.split(",").map((y) => (
                      <button
                        key={y}
                        onClick={() => jump(b + year * Number(y))}
                      >
                        Age {y} ↗
                      </button>
                    ))}
                </>
              ) : (
                <small>
                  Logged {a.created.slice(0, 10)} · {a.blind ? "Blind" : "Open"}{" "}
                  · Offset {a.shift}s
                </small>
              )}
              {kind === "Prediction" && (
                <div className="line wrap">
                  <small>{a.confidence}% confidence</small>
                  <input
                    aria-label="Outcome evidence"
                    placeholder="Independent source / URL"
                    value={a.source}
                    onChange={(e) => patch(a, { source: e.target.value })}
                  />
                  <select
                    aria-label="Outcome"
                    value={a.outcome}
                    onChange={(e) => patch(a, { outcome: e.target.value })}
                  >
                    {["Pending", "Hit", "Miss", "Inconclusive"].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </div>
              )}
              <button
                onClick={() => {
                  if (confirm("Delete this journal entry?"))
                    update(notes.filter((v) => v.key !== a.key));
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </>
      )}
    </>
  );
}
