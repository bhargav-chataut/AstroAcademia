import { useState } from "react";
import { activePath, timeline, age, stamp } from "../model";
import { Table, type Study } from "../tools";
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
          aria-label="Dasha system"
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
