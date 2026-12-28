import { useState, useMemo, useRef } from "react";
import { division, sign } from "../chart";
import { utc, stamp, names, type Geo, type Row, type Start } from "../model";
import { sky, bindus } from "../sky";
import { saved, store, type Note, randomHistorical } from "../practice";
import type { ModuleId } from "../modules";
const natal = (r: Row) => r.slice(9).filter((x) => x !== null) as number[];

export function useWorkspace(start: Start, initial: Row) {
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
  const [tab, activate] = useState<ModuleId>("charts"),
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

  const [showCharts, toggleCharts] = useState(false);
  const [picking, setPicking] = useState(false);
  const request = useRef(0);
  // Only mount tools after their first use, then retain local controls and drafts.
  const [visited, visit] = useState<ModuleId[]>([]);
  function pane(id: ModuleId) {
    visit((ids) => (ids.includes(id) ? ids : [...ids, id]));
    activate(id);
    if (id === "transits" && tab !== id) {
      show(true);
      clear(false);
    }
  }
  function open(r: Row, anon = false, g?: Geo) {
    request.current++;
    setPicking(false);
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
    activate("charts");
    visit([]);
    toggleCharts(false);
    switchMini(false);
    dialog("");
    add(0);
    window.scrollTo(0, 0);
  }

  async function random() {
    if (!aa.length) {
      const key = ++request.current;
      setPicking(true);
      try {
        const next = await randomHistorical(row[0]);
        if (request.current === key) open(next, true);
      } catch {
        if (request.current === key)
          alert("Unable to load a practice chart. Please try again.");
      } finally {
        if (request.current === key) setPicking(false);
      }
      return;
    }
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

  return {
    start,
    row,
    custom,
    blind,
    hide,
    t,
    setT,
    unit,
    units,
    focus,
    select,
    base,
    rotate,
    only,
    isolate,
    blank,
    clear,
    overlay,
    show,
    slow,
    restrict,
    double,
    intersect,
    extra,
    add,
    score,
    points,
    shift,
    adjust,
    tab,
    visited,
    pane,
    modal,
    dialog,
    mini,
    switchMini,
    notes,
    setNotes,
    aa,
    geo,
    b,
    x,
    speed,
    transit,
    go,
    risk,
    bav,
    open,
    random,
    cast,
    ctl,
    study,
    reliability,
    sensitive,
    readingTime,
    showCharts,
    toggleCharts,
    picking,
  };
}
export type Workspace = ReturnType<typeof useWorkspace>;
