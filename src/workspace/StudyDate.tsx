import {
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  PanelsTopLeft,
} from "lucide-react";
import { age, iso, day } from "../model";
import type { Workspace } from "./useWorkspace";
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

export function StudyDate({ desk }: { desk: Workspace }) {
  const {
    b,
    t,
    setT,
    unit,
    units,
    shift,
    pane,
    tab,
    showCharts,
    toggleCharts,
  } = desk;
  return (
    <div className="timebar box">
      <div className="line wrap">
        <span className="kicker">Study date · UT</span>
        <div className="line tight">
          <button aria-label="Previous" onClick={() => setT(step(t, unit, -1))}>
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
        {shift !== 0 && (
          <button className="on" onClick={() => pane("rectify")}>
            <SlidersHorizontal />
            Birth offset {shift}s
          </button>
        )}
        {tab !== "charts" && (
          <button
            className={showCharts ? "on" : "border"}
            aria-expanded={showCharts}
            onClick={() => toggleCharts(!showCharts)}
          >
            <PanelsTopLeft />
            {showCharts ? "Hide charts" : "Show charts"}
          </button>
        )}
      </div>
    </div>
  );
}
