import { bodies, signs, sign, angle, mansion, division } from "../chart";
import {
  age,
  stamp,
  pada,
  short,
  lords,
  status,
  mod,
  aspects,
  activePath,
} from "../model";
import type { Workspace } from "./useWorkspace";
const levels = ["Maha", "Antar", "Pratyantar", "Sookshma", "Prana"];

export function PlanetLens({ desk }: { desk: Workspace }) {
  const {
    mini,
    switchMini,
    focus,
    select,
    x,
    speed,
    geo,
    rotate,
    only,
    isolate,
    clear,
    b,
    t,
    pane,
  } = desk;
  const path = activePath(b, x[1], t);
  const placement = division(x[focus], desk.varga);
  const active = sign(x[focus]),
    target = lords[active],
    flags = status(x, speed, focus);
  const house = (s: number) =>
    geo ? "H" + (mod(s - sign(x[9])) + 1) : signs[s];
  const list = (arr: string[]) => arr.join(" · ") || "—";
  return (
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
              D{desk.varga} · {signs[sign(placement)]} {angle(placement)}
            </span>
          </div>
          <p>
            D1 · {signs[active]} {angle(x[focus])} · {mansion(x[focus])} · Pada{" "}
            {pada(x[focus])} · D9 {signs[sign(division(x[focus], 9))]}
          </p>
          {desk.varga !== 1 && (
            <small>
              Conditions and connections below use the D1 birth chart.
            </small>
          )}
          <dl>
            {[
              ["Condition", list(flags) || "—"],
              [
                "Owns",
                list(lords.flatMap((p, i) => (p === focus ? [house(i)] : []))),
              ],
              ["Aspects", list(aspects(focus, active).map(house))],
              [
                "With",
                list(
                  x
                    .slice(0, 9)
                    .flatMap((v, i) =>
                      i !== focus && sign(v) === active ? [bodies[i]] : [],
                    ),
                ),
              ],
              ["Dispositor", bodies[target]],
              [
                "Within 1°",
                list(
                  x.flatMap((v, i) =>
                    Math.abs((v % 30) - (x[focus] % 30)) <= 1 && i !== focus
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
                isolate(only.length === 1 && only[0] === focus ? [] : [focus]);
              }}
            >
              {only.length === 1 && only[0] === focus ? "Show all" : "Solo"}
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
          <button className="border" onClick={() => pane("dashas")}>
            Open timeline
          </button>
        </>
      )}
    </aside>
  );
}
