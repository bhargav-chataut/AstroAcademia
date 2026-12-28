import { useEffect, useState, useRef } from "react";
import {
  day,
  utc,
  age,
  stamp,
  type Geo,
  nak,
  short,
  mod,
  vim,
  starChain,
  activePath,
  timeline,
  pushkara,
  pada,
  tara,
  karakas,
  type Period,
} from "./model";
import { mansion, sign, signs, bodies, angle, division, stars } from "./chart";
import { strength, crossing } from "./sky";
export type Study = {
  x: number[];
  b: number;
  t: number;
  geo?: Geo;
  setT: (t: number) => void;
  focus: number;
  select: (i: number) => void;
};
export function Table({
  head,
  rows,
}: {
  head: string[];
  rows: React.ReactNode[][];
}) {
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            {head.map((v, i) => (
              <th key={i}>{v}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function StarTable({ study }: { study: Study }) {
  const [ref, choose] = useState(1);
  const { x, focus, select } = study;
  const sorted = karakas(x);
  return (
    <>
      <div className="line options">
        <label>
          Navatara from{" "}
          <select value={ref} onChange={(e) => choose(+e.target.value)}>
            {x.map((_, i) => (
              <option key={i} value={i}>
                {bodies[i]}
              </option>
            ))}
          </select>
        </label>
        <small>
          {bodies[focus]} · Star lords &nbsp; {starChain(x, focus)}
        </small>
      </div>
      <Table
        head={[
          "Graha",
          "Sign",
          "Degree",
          "Nakshatra",
          "Pada",
          "Star lord",
          "D9",
          "Tara",
          "Karaka",
          "Pushkara",
        ]}
        rows={x.map((v, i) => [
          <button
            className={focus === i ? "accent" : ""}
            onClick={() => select(i)}
          >
            {bodies[i]}
          </button>,
          signs[sign(v)],
          angle(v),
          mansion(v),
          pada(v),
          bodies[vim[nak(v) % 9]],
          signs[sign(division(v, 9))],
          tara[mod(nak(v) - nak(x[ref]), 27) % 9],
          ["AK", "AmK", "BK", "MK", "PK", "GK", "DK"][sorted.indexOf(i)] ?? "—",
          pushkara(v) || "—",
        ])}
      />
      <p>
        Seven chara karakas ranked by sign degree. PN marks Pushkara Navamsa. PB
        marks a 0.5° window around the 21°, 14°, 24°, 7° repeating Bhaga points.
      </p>
      <details>
        <summary>All 27 Navatara positions</summary>
        <Table
          head={["Tara", "First", "Second", "Third"]}
          rows={tara.map((a, i) => [
            a,
            ...[0, 9, 18].map((n) => stars[(nak(x[ref]) + i + n) % 27]),
          ])}
        />
      </details>
    </>
  );
}
export function Periods({ study }: { study: Study }) {
  const { x, b, t, setT } = study;
  const [system, pick] = useState("Vimshottari"),
    [level, setLevel] = useState(0);
  const path = activePath(b, x[1], t);
  const rows = timeline(system, b, x[1], t, path[level - 1]);
  return (
    <>
      <div className="line options">
        <select
          value={system}
          onChange={(e) => {
            pick(e.target.value);
            setLevel(0);
          }}
        >
          {["Vimshottari", "Yogini", "Kaal Chakra"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        {system === "Vimshottari" &&
          ["Maha", "Antar", "Pratyantar", "Sookshma", "Prana"].map((v, i) => (
            <button
              key={i}
              disabled={i > path.length}
              className={i === level ? "on" : ""}
              onClick={() => setLevel(i)}
            >
              {v}
            </button>
          ))}
      </div>
      <p>
        {system === "Kaal Chakra"
          ? "Repeating birth pada · Whole-cycle balance, experimental."
          : system === "Yogini"
            ? "Eight Yoginis · 36-year cycle."
            : "Select a period start to explore its subdivisions."}{" "}
        365.25-day years · UT · Ages from birth in years and days.
      </p>
      {rows.some((p) => p.from <= t && t < p.to) && t >= b && (
        <p className="gold">
          Active at {stamp(t)} ·{" "}
          {rows.find((p) => p.from <= t && p.to > t)?.lord} · Age {age(b, t)}
        </p>
      )}
      {level > 0 && !path[level - 1] ? (
        <p>Choose a date after birth.</p>
      ) : (
        <Table
          head={["Period", "From UT", "Age at start", "Until UT", "Age at end"]}
          rows={rows.map((p) => {
            const from = Math.max(b, p.from);
            return [
              <button
                className={from <= t && p.to > t ? "accent" : ""}
                onClick={() => setT(Math.ceil(from / 1000) * 1000)}
              >
                {from <= t && p.to > t ? "● " : ""}
                {p.lord}
              </button>,
              stamp(from),
              age(b, from),
              stamp(p.to),
              age(b, p.to),
            ];
          })}
        />
      )}
    </>
  );
}
export function Strength({ study, bav }: { study: Study; bav: number[][] }) {
  if (!study.geo)
    return (
      <p>
        Reliable coordinates are missing. Shadbala and the ascendant
        contribution to Ashtakavarga are unavailable.
      </p>
    );
  let data: ReturnType<typeof strength> | null = null;
  try {
    data = strength(study.b, study.geo);
  } catch {}
  return (
    <>
      <h3>Shadbala · Virupas</h3>
      {data ? (
        <Table
          head={[
            "Graha",
            "Sthana",
            "Dig",
            "Kala",
            "Cheshta",
            "Naisargika",
            "Drik",
            "Total",
          ]}
          rows={data.map(([p, ...v]) => [p, ...v.map((a) => a.toFixed(1))])}
        />
      ) : (
        <p>Unavailable for this location and time.</p>
      )}
      <h3>Ashtakavarga · Bindus</h3>
      <Table
        head={["Table", ...signs.map((s) => s.slice(0, 3)), "Total"]}
        rows={bav.map((r, i) => [
          i ? bodies[i - 1] : "SAV",
          ...r,
          r.reduce((a, b) => a + b, 0),
        ])}
      />
    </>
  );
}
export function SearchTime({ study, go }: { study: Study; go: number[] }) {
  const { x, geo, t, setT, focus } = study;
  const [p, pick] = useState(4),
    [target, setTarget] = useState(focus),
    [result, found] = useState<number | null>(null),
    [msg, info] = useState("");
  const run = useRef(0);
  useEffect(() => {
    run.current++;
    info("");
    found(null);
    return () => {
      run.current++;
    };
  }, [p, target, x, t]);
  async function find() {
    const key = ++run.current;
    info("Searching…");
    found(null);
    try {
      let when = await crossing(
        t,
        p,
        target === -1 ? null : x[target],
        geo,
        () => key !== run.current,
      );
      if (key !== run.current) return;
      found(when);
      info(when ? "" : "No crossing in the search window.");
    } catch {
      info("Could not calculate this crossing.");
    }
  }
  return (
    <>
      <div className="line options">
        <label>
          Moving{" "}
          <select
            value={p}
            onChange={(e) => {
              pick(+e.target.value);
              if (+e.target.value === 9) setTarget(-1);
            }}
          >
            {x.map((_, i) => (
              <option key={i} value={i}>
                {bodies[i]}
              </option>
            ))}
          </select>
        </label>
        <select value={target} onChange={(e) => setTarget(+e.target.value)}>
          <option value={-1}>Next pada boundary</option>
          {x.map((v, i) => (
            <option key={i} value={i}>
              Cross natal {bodies[i]} · {signs[sign(v)]} {angle(v)}
            </option>
          ))}
        </select>
        <button
          className="primary"
          disabled={msg === "Searching…"}
          onClick={find}
        >
          Find next
        </button>
        {msg}
        {result && (
          <button className="on" onClick={() => setT(result)}>
            Go to {stamp(result)} UT →
          </button>
        )}
      </div>
      <p>
        Search starts at the study date. Sampled crossings are refined to a
        second and can miss short reversals. Ascendant uses the chart location.
      </p>
      <Table
        head={["Transit", "Sign", "Degree", "Nakshatra", "Pada"]}
        rows={go.map((v, i) => [
          bodies[i],
          signs[sign(v)],
          angle(v),
          mansion(v),
          pada(v),
        ])}
      />
    </>
  );
}
