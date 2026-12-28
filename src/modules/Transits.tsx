import { useState, useEffect, useRef } from "react";
import { crossing } from "../sky";
import { stamp, pada } from "../model";
import { bodies, signs, sign, angle, mansion } from "../chart";
import { Table, type Study } from "../tools";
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
        <select
          aria-label="Crossing target"
          value={target}
          onChange={(e) => setTarget(+e.target.value)}
        >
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
            Go to {stamp(result)} UT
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
