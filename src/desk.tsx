import React, { useState, useMemo, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  Library,
  EyeOff,
  Eye,
  Orbit,
  Search,
  ChevronLeft,
  ChevronRight,
  Dices,
  SlidersHorizontal,
  Clock3,
  RotateCcw,
  Plus,
  Compass,
  ChevronDown,
  ArrowUpRight,
  X,
  NotebookPen,
  ChartNoAxesColumn,
  Globe2,
  CalendarRange,
  Sparkles,
  ScanEye,
  Info,
} from "lucide-react";
import { bodies, signs, division, mansion, angle, sign } from "./chart";
import {
  age,
  utc,
  iso,
  stamp,
  mod,
  day,
  names,
  short,
  pada,
  aspects,
  status,
  lords,
  activePath,
  type Geo,
  type Row,
  type Start,
} from "./model";
import { sky, init, bindus } from "./sky";
import { Diagram } from "./diagram";
import { Strength, Periods, SearchTime, StarTable } from "./tools";
import { Journal, Finder, store, saved, get, type Note } from "./practice";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/newsreader/latin-400.css";
import "./desk.css";

const tabs = [
  "Nakshatras",
  "Dashas",
  "Transits",
  "Strength",
  "Rectification",
  "Notebook",
];
const icons = [
  Sparkles,
  CalendarRange,
  Globe2,
  ChartNoAxesColumn,
  SlidersHorizontal,
  NotebookPen,
];
const levels = ["Maha", "Antar", "Pratyantar", "Sookshma", "Prana"];
const options = (a: string[]) =>
  a.map((v, i) => (
    <option value={i} key={i}>
      {v}
    </option>
  ));
const natal = (r: Row) => r.slice(9).filter((x) => x !== null) as number[];
function LocationForm({
  create,
}: {
  create: (geo: Geo, time: number, label: string) => void;
}) {
  const [lat, setLat] = useState(""),
    [lon, setLon] = useState(""),
    [msg, info] = useState("");
  const [now, toggle] = useState(true);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const time = now ? Date.now() : utc(String(f.get("when")));
    const g: Geo = [+lat, +lon, 0];
    try {
      sky(time, g);
      create(
        g,
        time,
        now ? "Prashna" : String(f.get("name") || "Personal chart"),
      );
    } catch {
      info("Unsupported place or date. Check your inputs.");
    }
  }
  return (
    <>
      <h2>{now ? "Prashna" : "New chart"}</h2>
      <div className="line options">
        <button className={now ? "on" : ""} onClick={() => toggle(true)}>
          Current moment
        </button>
        <button className={now ? "" : "on"} onClick={() => toggle(false)}>
          Enter birth time
        </button>
      </div>
      <form className="form" onSubmit={submit}>
        {!now && (
          <>
            <label>
              Chart name
              <input name="name" />
            </label>
            <label>
              Birth time in UTC
              <input
                type="datetime-local"
                step="1"
                required
                name="when"
                min="1600-01-01T00:00"
                max="2200-12-31T23:59"
              />
            </label>
          </>
        )}
        <label>
          Latitude · north positive
          <input
            required
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            min="-89"
            max="89"
            type="number"
            step="any"
          />
        </label>
        <label>
          Longitude · east positive
          <input
            required
            value={lon}
            onChange={(e) => setLon(e.target.value)}
            min="-180"
            max="180"
            type="number"
            step="any"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            if (!navigator.geolocation)
              return info("Enter coordinates manually.");
            info("Looking up location…");
            navigator.geolocation.getCurrentPosition(
              (p) => {
                setLat(String(p.coords.latitude));
                setLon(String(p.coords.longitude));
                info("");
              },
              () => info("Enter coordinates manually."),
            );
          }}
        >
          Use device location
        </button>
        <p>
          Locations stay in this browser. The chart lasts for this session.{" "}
          {msg}
        </p>
        <button className="primary">Cast chart</button>
      </form>
    </>
  );
}
function step(t: number, u: string, dir: number) {
  const m = new Date(t);
  if (u === "Day") return t + day * dir;
  const d = m.getUTCDate();
  m.setUTCDate(1);
  m.setUTCMonth(m.getUTCMonth() + (u === "Month" ? 1 : 12) * dir);
  m.setUTCDate(
    Math.min(
      d,
      new Date(
        Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 0),
      ).getUTCDate(),
    ),
  );
  return +m;
}
function Desk({ start, initial }: { start: Start; initial: Row }) {
  const [row, setRow] = useState(initial),
    [custom, locate] = useState<Geo | undefined>(),
    [blind, hide] = useState(false);
  const [t, setT] = useState(Math.floor(Date.now() / 1000) * 1000),
    [unit, units] = useState("Day");
  const [focus, select] = useState(4),
    [base, rotate] = useState(-1),
    [only, isolate] = useState<number[]>([]),
    [blank, clear] = useState(false);
  const [overlay, show] = useState(false),
    [slow, restrict] = useState(true),
    [double, intersect] = useState(true);
  const [extra, add] = useState(0),
    [score, points] = useState(-1),
    [shift, adjust] = useState(0);
  const [tab, activate] = useState(0),
    [modal, dialog] = useState(""),
    [mini, switchMini] = useState(false);
  const [notes, setNotes] = useState<Note[]>(() => saved("journal", []));
  const aa = start.featured.filter((r) => r[6] === "AA");
  const geo = custom ?? start.geo[row[0]],
    origin = utc(row[4]!),
    b = origin + shift * 1000;
  const data = useMemo(() => sky(b, geo), [b, geo]);
  const x = useMemo(
    () => (shift || custom ? data.x : natal(row)),
    [data, row, custom, shift],
  );
  const speed = data.speed;
  const transit = useMemo(() => sky(t, geo).x, [t, geo]),
    go = transit.slice(0, 9);
  const path = activePath(b, x[1], t);
  const risk = useMemo(() => {
    if (!geo) return [];
    const lo = sky(b - 60000, geo).x[9],
      hi = sky(b + 60000, geo).x[9];
    return Object.keys(names)
      .map(Number)
      .filter((n) =>
        [lo, hi].some((v) => sign(division(v, n)) !== sign(division(x[9], n))),
      );
  }, [b, geo, x]);
  const bav = useMemo(() => (geo ? bindus(x) : []), [x, geo]);
  const work = useRef<HTMLDivElement>(null),
    pop = useRef<HTMLDialogElement>(null);
  function pane(i: number) {
    activate(i);
    if (i === 2) {
      show(true);
      clear(false);
    }
    requestAnimationFrame(() =>
      work.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }
  useEffect(() => {
    if (modal) pop.current?.showModal();
    else pop.current?.close();
  }, [modal]);
  function open(r: Row, anon = false, g?: Geo) {
    setRow(r);
    hide(anon);
    locate(g);
    adjust(0);
    rotate(-1);
    isolate([]);
    clear(false);
    select(4);
    points(-1);
    show(false);
    activate(0);
    dialog("");
    add(0);
    window.scrollTo(0, 0);
  }
  function random() {
    const used = saved<string[]>("practice", []);
    const available = aa.filter((r) => r[0] !== row[0]);
    const unseen = available.filter((r) => !used.includes(r[0]));
    const pool = unseen.length ? unseen : available;
    if (!pool.length) return;
    const next = pool[Math.floor(Math.random() * pool.length)];
    store("practice", [...(unseen.length ? used : []), next[0]]);
    open(next, true);
  }
  function cast(g: Geo, time: number, label: string) {
    let stampUT = stamp(time);
    const r: Row = [
      "own-" + stampUT + "-" + g.join(" "),
      label,
      "Personal",
      null,
      stampUT,
      g
        .slice(0, 2)
        .map((v) => v.toFixed(4))
        .join(", "),
      null,
      "",
      0,
      ...sky(time, g).x,
    ];
    open(r, false, g);
    setT(Math.floor(time / 1000) * 1000);
  }
  const active = sign(x[focus]),
    target = lords[active],
    flags = status(x, speed, focus);
  const house = (s: number) =>
    geo ? "H" + (mod(s - sign(x[9])) + 1) : signs[s];
  const list = (arr: string[]) => arr.join(" · ") || "—";
  const ctl = {
    focus,
    select: (i: number) => {
      select(i);
      switchMini(false);
    },
    rotate,
    base,
    only,
    blank,
    slow,
    overlay,
    double,
    scores: score >= 0 ? bav[score] : null,
  };
  const study = { x, b, t, geo, focus, select, setT };
  const reliability = custom
    ? "User entry"
    : row[6]
      ? "Rodden " + row[6]
      : "Unrated";
  const sensitive =
    !!geo &&
    (!["AA", "A"].includes(row[6] ?? "") || extra === 60 || shift !== 0);
  const readingTime = stamp(b + (geo?.[2] ?? 0) * 60000);
  return (
    <>
      <header>
        <nav>
          <div className="logo">
            <svg
              width="33"
              height="33"
              viewBox="0 0 40 40"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="20" cy="20" r="15" />
              <ellipse
                cx="20"
                cy="20"
                rx="7"
                ry="19"
                transform="rotate(45 20 20)"
              />
              <path
                d="M20 3L23 17 37 20 23 23 20 37 17 23 3 20 17 17Z"
                fill="currentColor"
              />
            </svg>
            AstroAcademia
          </div>
          <div className="navlinks">
            <button className="here" onClick={() => window.scrollTo(0, 0)}>
              <Compass />
              Workspace
            </button>
            <a href="./library.html">
              <Library />
              Library
            </a>
            <button onClick={() => pane(5)}>
              <NotebookPen />
              Notebook
            </button>
          </div>
          <div className="line right">
            <button title="Calculation notes" onClick={() => dialog("Methods")}>
              <Info />
            </button>
            <button className="border" onClick={() => dialog("Cast chart")}>
              <Plus />
              Prashna
            </button>
          </div>
        </nav>
      </header>
      <main>
        <div className="headline">
          <div>
            <div className="line titleline">
              <button className="who" onClick={() => dialog("Chart library")}>
                <h1>{blind ? "Anonymous chart" : row[1]}</h1>
                <ChevronDown />
              </button>
              <span className={"rating " + (row[6] === "AA" ? "safe" : "")}>
                {reliability}
              </span>
            </div>
            <div className="meta">
              {blind ? (
                "Identity hidden"
              ) : (
                <>
                  {row[2].replaceAll("-", " ")} <i /> {readingTime}{" "}
                  {geo && !custom ? "local" : "UT"} <i />{" "}
                  {row[5] || "Place unknown"}{" "}
                  {row[7] && (
                    <a
                      title="Open source"
                      href={row[7]}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ArrowUpRight />
                    </a>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="line wrap">
            <button className="border" onClick={() => dialog("Chart library")}>
              <Search />
              Find chart
            </button>
            <button className="border" onClick={() => hide(!blind)}>
              {blind ? <Eye /> : <EyeOff />}
              {blind ? "Reveal" : "Hide identity"}
            </button>
            {aa.length > 0 && (
              <button className="primary" onClick={random}>
                <Dices />
                Practice
              </button>
            )}
          </div>
        </div>
        <div className="timebar box">
          <div className="line wrap">
            <span className="kicker">Study date · UT</span>
            <div className="line tight">
              <button
                aria-label="Previous"
                onClick={() => setT(step(t, unit, -1))}
              >
                <ChevronLeft />
              </button>
              <input
                aria-label="Study date UT"
                type="datetime-local"
                step="1"
                min="1600-01-01T00:00"
                max="2300-12-31T23:59"
                value={iso(t)}
                onChange={(e) => {
                  let v = e.target.valueAsNumber;
                  if (
                    Number.isFinite(v) &&
                    v > Date.UTC(1599, 11, 31) &&
                    v < Date.UTC(2301, 0)
                  )
                    setT(v);
                }}
              />
              <button aria-label="Next" onClick={() => setT(step(t, unit, 1))}>
                <ChevronRight />
              </button>
              <select
                aria-label="Time step"
                value={unit}
                onChange={(e) => units(e.target.value)}
              >
                {["Day", "Month", "Year"].map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
            <button onClick={() => setT(Math.floor(Date.now() / 1000) * 1000)}>
              Now
            </button>
            <small>Age {age(b, t)}</small>
          </div>
          <div className="line wrap">
            <button
              className={overlay ? "on" : ""}
              onClick={() => {
                show(!overlay);
                clear(false);
              }}
            >
              <Orbit />
              Transits
            </button>
            <button onClick={() => pane(4)} className={shift ? "on" : ""}>
              <SlidersHorizontal />
              {shift ? shift + "s" : "Rectify"}
            </button>
          </div>
        </div>
        <div className="toolbar line wrap">
          <div className="line tight">
            <span>From</span>
            <select
              aria-label="Chart reference"
              value={base}
              onChange={(e) => rotate(+e.target.value)}
            >
              <option value={-1}>{geo ? "Lagna" : "Aries"}</option>
              {options(bodies.slice(0, 9))}
              {signs.map((s, i) => (
                <option key={s} value={10 + i}>
                  {geo ? "House " + (i + 1) : s}
                </option>
              ))}
            </select>
          </div>
          <button
            className={blank ? "on" : ""}
            onClick={() => {
              clear(!blank);
              show(false);
            }}
          >
            Blank
          </button>
          <button
            onClick={() => dialog("Isolate planets")}
            className={only.length ? "on" : ""}
          >
            Isolate{only.length ? " · " + only.length : ""}
          </button>
          {geo && (
            <select
              value={score}
              aria-label="Ashtakavarga display"
              onChange={(e) => points(+e.target.value)}
            >
              <option value={-1}>Bindus off</option>
              {options(["SAV", ...bodies.slice(0, 7).map((s) => s + " BAV")])}
            </select>
          )}
          <button
            title="Reset chart layers"
            onClick={() => {
              rotate(-1);
              isolate([]);
              clear(false);
              show(false);
              points(-1);
              add(0);
            }}
          >
            <RotateCcw />
            Reset
          </button>
          <select
            aria-label="Additional varga"
            className="right"
            value={extra}
            onChange={(e) => add(+e.target.value)}
          >
            <option value={0}>＋ Add varga</option>
            {Object.keys(names)
              .map(Number)
              .filter((i) => i !== 1 && i !== 9)
              .map((n) => (
                <option key={n} value={n}>
                  D{n} · {names[n]}
                </option>
              ))}
          </select>
        </div>
        {overlay && (
          <div className="line options">
            <span className="aqua">D1 transit overlay</span>
            <label>
              <input
                type="checkbox"
                checked={slow}
                onChange={(e) => restrict(e.target.checked)}
              />{" "}
              Slow planets only
            </label>
            <label>
              <input
                type="checkbox"
                checked={double}
                onChange={(e) => intersect(e.target.checked)}
              />{" "}
              Jupiter + Saturn shared aspects (teal)
            </label>
          </div>
        )}
        {sensitive && (
          <p className="warn">
            {extra === 60
              ? "D60 is highly time-sensitive. Confirm birth time to seconds. "
              : ""}
            {shift
              ? "Testing an adjusted time. Original record unchanged."
              : row[6] !== "AA"
                ? "Check the recorded birth time before relying on divisional ascendants."
                : ""}
          </p>
        )}
        <div className={"layout " + (extra ? "triple" : "")}>
          {[1, 9, extra].filter(Boolean).map((n) => (
            <Diagram key={n} n={n} x={x} speed={speed} go={go} ctl={ctl} />
          ))}
          <aside className="box">
            <div className="mini">
              <button
                className={!mini ? "active" : ""}
                onClick={() => switchMini(false)}
              >
                Planet lens
              </button>
              <button
                className={mini ? "active" : ""}
                onClick={() => switchMini(true)}
              >
                Active dashas
              </button>
            </div>
            {!mini ? (
              <>
                <div className="planetrow">
                  {x.map((v, i) => (
                    <button
                      title={bodies[i]}
                      key={i}
                      className={focus === i ? "on" : ""}
                      onClick={() => select(i)}
                    >
                      {short[i]}
                    </button>
                  ))}
                </div>
                <div className="line">
                  <h2>{bodies[focus]}</h2>
                  <span className="gold right">
                    {signs[active]} {angle(x[focus])}
                  </span>
                </div>
                <p>
                  {mansion(x[focus])} · Pada {pada(x[focus])} · D9{" "}
                  {signs[sign(division(x[focus], 9))]}
                </p>
                <dl>
                  {[
                    ["Condition", list(flags) || "—"],
                    [
                      "Owns",
                      list(
                        lords.flatMap((p, i) =>
                          p === focus ? [house(i)] : [],
                        ),
                      ),
                    ],
                    ["Aspects", list(aspects(focus, active).map(house))],
                    [
                      "With",
                      list(
                        x
                          .slice(0, 9)
                          .flatMap((v, i) =>
                            i !== focus && sign(v) === active
                              ? [bodies[i]]
                              : [],
                          ),
                      ),
                    ],
                    ["Dispositor", bodies[target]],
                    [
                      "Within 1°",
                      list(
                        x.flatMap((v, i) =>
                          Math.abs((v % 30) - (x[focus] % 30)) <= 1 &&
                          i !== focus
                            ? [short[i]]
                            : [],
                        ),
                      ),
                    ],
                  ].map(([a, b]) => (
                    <div key={a}>
                      <dt>{a}</dt>
                      <dd>{b}</dd>
                    </div>
                  ))}
                </dl>
                <div className="line wrap">
                  <button
                    className="border"
                    onClick={() => rotate(focus === 9 ? -1 : focus)}
                  >
                    Rotate here
                  </button>
                  <button
                    className="border"
                    onClick={() => {
                      clear(false);
                      isolate(
                        only.length === 1 && only[0] === focus ? [] : [focus],
                      );
                    }}
                  >
                    {only.length === 1 && only[0] === focus
                      ? "Show all"
                      : "Solo"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3>Vimshottari</h3>
                {path.length ? (
                  path.map((p, i) => (
                    <div key={i} className="period">
                      <div className="line">
                        <b>{levels[i]}</b>
                        <span className="gold right">{p.lord}</span>
                      </div>
                      <small>
                        {stamp(Math.max(b, p.from)).slice(0, 10)} ·{" "}
                        {age(b, Math.max(b, p.from))}
                      </small>
                    </div>
                  ))
                ) : (
                  <p>Choose a date after birth.</p>
                )}
                <button className="border" onClick={() => pane(1)}>
                  Open timeline →
                </button>
              </>
            )}
          </aside>
        </div>
        <div className="legend line wrap">
          <span>Click a sign to rotate · Select a planet to trace it</span>
          <span className="gold">● Selected / dot marks rulership</span>
          <span className="lilac">● Aspect</span>
          <span className="aqua">● Dispositor / transit</span>
          <span>℞ Retrograde &nbsp; * Combust</span>
        </div>
        <div className="work box" ref={work}>
          <div className="tabrow">
            {tabs.map((name, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={i}
                  className={tab === i ? "active" : ""}
                  onClick={() => pane(i)}
                >
                  <Icon />
                  {name}
                </button>
              );
            })}
          </div>
          <div className="body" key={row[0]}>
            {tab === 0 && <StarTable study={study} />}
            {tab === 1 && <Periods study={study} />}
            {tab === 2 && <SearchTime study={study} go={transit} />}
            {tab === 3 && <Strength study={study} bav={bav} />}
            {tab === 4 && (
              <>
                <div className="line wrap">
                  <h2>{stamp(b)} UT</h2>
                  <span className="gold">
                    {shift > 0 ? "+" : ""}
                    {shift}s
                  </span>
                  <button className="border" onClick={() => adjust(0)}>
                    Original
                  </button>
                </div>
                <div className="line">
                  <button onClick={() => adjust(Math.max(-1800, shift - 1))}>
                    −1s
                  </button>
                  <input
                    className="slider"
                    type="range"
                    min="-1800"
                    max="1800"
                    value={shift}
                    onChange={(e) => adjust(+e.target.value)}
                    aria-label="Birth time offset in seconds"
                  />
                  <button onClick={() => adjust(Math.min(1800, shift + 1))}>
                    +1s
                  </button>
                </div>
                {geo && (
                  <p className="gold">
                    {risk.length
                      ? "Rising sign changes within ±1 minute in " +
                        risk.map((n) => "D" + n).join(", ")
                      : "No rising sign changes at the ±1 minute test points."}
                  </p>
                )}
                <p>
                  ±30 minutes around recorded UT · {reliability}.{" "}
                  {geo
                    ? "The indicators below compare each rising sign with the original chart."
                    : "Location unavailable. Only planetary changes can be checked."}
                </p>
                {geo && (
                  <div className="line wrap">
                    {Object.keys(names)
                      .map(Number)
                      .map((n) => {
                        const a = sign(division(row[18]!, n)),
                          c = sign(division(x[9], n));
                        return (
                          <span
                            key={n}
                            className={"pill " + (a !== c ? "changed" : "")}
                          >
                            D{n} · {a !== c ? signs[a] + " → " : ""}
                            {signs[c]}
                          </span>
                        );
                      })}
                  </div>
                )}
              </>
            )}
            {tab === 5 && (
              <Journal
                key={row[0]}
                id={row[0]}
                t={t}
                blind={blind}
                shift={shift}
                x={x}
                b={b}
                jump={setT}
                notes={notes}
                update={(v) => {
                  store("journal", v);
                  setNotes(v);
                }}
              />
            )}
          </div>
        </div>
        <footer>
          <span>
            Sidereal · Lahiri / Indian Official · Mean nodes · Whole signs
          </span>
          <button onClick={() => dialog("Methods")}>
            Methods &amp; sources
          </button>
        </footer>
      </main>
      <dialog
        ref={pop}
        onCancel={() => dialog("")}
        onClick={(e) => {
          if (e.target === pop.current) dialog("");
        }}
      >
        <div className="dialogbody">
          <div className="line">
            <span className="kicker">{modal}</span>
            <button className="right" onClick={() => dialog("")}>
              <X />
            </button>
          </div>
          {modal === "Chart library" && (
            <Finder start={start} x={x} open={open} />
          )}
          {modal === "Cast chart" && <LocationForm create={cast} />}
          {modal === "Isolate planets" && (
            <>
              <p>Choose which natal placements to show.</p>
              <div className="line wrap">
                {x.map((v, i) => (
                  <button
                    key={i}
                    className={only.includes(i) ? "on" : ""}
                    onClick={() => {
                      clear(false);
                      isolate(
                        only.includes(i)
                          ? only.filter((j) => j !== i)
                          : [...only, i],
                      );
                    }}
                  >
                    {bodies[i]}
                  </button>
                ))}
              </div>
              <div className="line options">
                <button onClick={() => isolate([])}>Show all</button>
                <button className="primary" onClick={() => dialog("")}>
                  Done
                </button>
              </div>
            </>
          )}
          {modal === "Methods" && (
            <>
              <h2>Calculation notes</h2>
              <p>
                Archive positions use Lahiri from Swiss Ephemeris. Adjustments,
                current charts and transit searches use Vedaksha 11.2.1, Indian
                Official. Local clock offsets are held fixed during time
                experiments. Shadbala uses Placidus angular cusps. Dates are UT
                unless labeled local.
              </p>
              <p>
                Aspects use whole signs with special aspects for Mars, Jupiter
                and Saturn. Shared aspects exclude occupancy. Nodes have no
                assigned aspects. Conjunction means sharing a sign. Combustion
                uses Mars 17°, Mercury 14° or 12° retrograde, Jupiter 11°, Venus
                10° or 8° retrograde and Saturn 15°. Crowded cells abbreviate
                labels. The lens always describes D1.
              </p>
              <p>
                Source ratings are evidence categories. Timing results depend on
                the chosen convention and recorded time. Astrological
                interpretations are for study. Private notes and practice scores
                stay in this browser.
              </p>
              <a href="./engine-license.txt">
                Vedaksha · noncommercial license
              </a>
              <p>
                Historical data from{" "}
                <a href="https://opengauquelin.org/downloads">Open Gauquelin</a>{" "}
                · normalized, grouped and computed positions under{" "}
                <a href="https://creativecommons.org/licenses/by-sa/4.0/">
                  CC BY-SA 4.0
                </a>
                . Featured profiles, when available, are private Astro-Databank
                research notes.
              </p>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
Promise.all([get<Start>("start"), init()])
  .then(([start]) => {
    let r = start.featured[0] ?? start.first;
    try {
      const selected = JSON.parse(
        sessionStorage.getItem("astro.open") || "null",
      );
      sessionStorage.removeItem("astro.open");
      if (selected && selected[4] && selected[9] != null) r = selected;
    } catch {}
    root.render(<Desk start={start} initial={r} />);
  })
  .catch(() =>
    root.render(
      <p>
        Unable to load the calculation engine or chart data.{" "}
        <a href="./library.html">Open the original library</a>
      </p>,
    ),
  );
