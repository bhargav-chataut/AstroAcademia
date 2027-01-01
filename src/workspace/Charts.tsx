import { RotateCcw, Orbit, Layers, Maximize2, X } from "lucide-react";
import { useState } from "react";
import { names } from "../model";
import { bodies, signs } from "../chart";
import { Diagram } from "../diagram";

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
    varga,
    setVarga,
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

  const [zoom, enlarge] = useState(false);
  const layered =
    base !== -1 || only.length > 0 || blank || score >= 0 || overlay;
  return (
    <div className="single">
      <div
        className={"sheet box" + (zoom ? " zoom" : "")}
        onKeyDown={(e) => {
          if (e.key === "Escape") enlarge(false);
        }}
      >
        <div className="line chartbar">
          <select
            aria-label="Chart division"
            value={varga}
            onChange={(e) => setVarga(+e.target.value)}
          >
            {[1, 9, 10, 3, 4, 7, 12, 24, 30, 60].map((n) => (
              <option key={n} value={n}>
                D{n} · {n === 1 ? "Birth chart" : names[n]}
              </option>
            ))}
          </select>
          <button
            className={"right " + (expanded || layered ? "on" : "")}
            aria-expanded={expanded}
            onClick={() => expand(!expanded)}
          >
            <Layers />
            Layers
          </button>
          <button
            aria-label={zoom ? "Close enlarged chart" : "Expand chart"}
            onClick={() => enlarge(!zoom)}
          >
            {zoom ? <X /> : <Maximize2 />}
          </button>
        </div>
        {expanded && (
          <div className="line wrap options layers">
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
              aria-pressed={overlay}
              title="D1 transit overlay"
              className={overlay ? "on" : ""}
              onClick={() => {
                if (!overlay) setVarga(1);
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
                setVarga(1);
              }}
            >
              <RotateCcw />
              Reset
            </button>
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
                onChange={(e) => {
                  points(+e.target.value);
                  setVarga(1);
                }}
              >
                <option value={-1}>Bindus off</option>
                {options(["SAV", ...bodies.slice(0, 7).map((s) => s + " BAV")])}
              </select>
            )}
          </div>
        )}
        {expanded && overlay && varga === 1 && (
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
            {varga === 60
              ? "D60 is highly time-sensitive. Confirm birth time to seconds. "
              : ""}
            {shift
              ? "Testing an adjusted time. Original record unchanged."
              : row[6] !== "AA"
                ? "Check the recorded birth time before relying on divisional ascendants."
                : ""}
          </p>
        )}

        <Diagram
          n={varga}
          x={x}
          speed={speed}
          go={go}
          ctl={{
            ...ctl,
            select: (i) => {
              enlarge(false);
              ctl.select(i);
            },
          }}
        />
        <div className="chartnote">
          {blank ? (
            "Blank chart · Use Layers to restore planets"
          ) : base !== -1 ? (
            <button onClick={() => rotate(-1)}>Reset rotation</button>
          ) : overlay && varga === 1 ? (
            <button
              onClick={() => {
                enlarge(false);
                desk.pane("transits");
              }}
            >
              D1 transits · {new Date(desk.t).toISOString().slice(0, 10)}
            </button>
          ) : desk.tab === "lens" ? (
            "Coral marks your selection · Lavender marks aspects"
          ) : (
            "Select a planet to explore it"
          )}
        </div>
      </div>
    </div>
  );
}
