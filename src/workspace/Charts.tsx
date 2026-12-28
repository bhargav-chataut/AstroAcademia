import { RotateCcw, Orbit, Layers } from "lucide-react";
import { useState } from "react";
import { names } from "../model";
import { bodies, signs } from "../chart";
import { Diagram } from "../diagram";
import { PlanetLens } from "./PlanetLens";
import type { Workspace } from "./useWorkspace";
const options = (a: string[]) =>
  a.map((v, i) => (
    <option value={i} key={i}>
      {v}
    </option>
  ));

export function Charts({ desk }: { desk: Workspace }) {
  const {
    base,
    rotate,
    geo,
    blank,
    clear,
    show,
    dialog,
    only,
    score,
    points,
    add,
    extra,
    isolate,
    overlay,
    slow,
    restrict,
    double,
    intersect,
    sensitive,
    shift,
    row,
    x,
    speed,
    go,
    ctl,
  } = desk;
  const [expanded, expand] = useState(false);
  const layers = [
    blank && "Blank",
    only.length > 0 && "Isolated",
    score >= 0 && "Bindus",
  ].filter(Boolean);
  return (
    <>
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
          className={expanded || layers.length ? "on" : ""}
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
        >
          <Layers />
          Layers{layers.length ? " · " + layers.join(", ") : ""}
        </button>
        <button
          aria-pressed={overlay}
          title="D1 transit overlay"
          className={overlay ? "on" : ""}
          onClick={() => {
            show(!overlay);
            clear(false);
          }}
        >
          <Orbit />
          Overlay
        </button>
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
      {expanded && (
        <div className="line wrap options layers">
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
        </div>
      )}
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
        <PlanetLens desk={desk} />{" "}
      </div>
      <div className="legend line wrap">
        <span>Click a sign to rotate · Select a planet to trace it</span>
        <span className="gold">● Selected / dot marks rulership</span>
        <span className="lilac">● Aspect</span>
        <span className="aqua">● Dispositor / transit</span>
        <span>℞ Retrograde &nbsp; * Combust</span>
      </div>
    </>
  );
}
