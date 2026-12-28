import { division, sign, signs } from "../chart";
import { names, stamp } from "../model";
import type { Workspace } from "../workspace/useWorkspace";
export function Rectification({ desk }: { desk: Workspace }) {
  const { b, shift, adjust, geo, risk, reliability, row, x } = desk;
  return (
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
        <button onClick={() => adjust(Math.max(-1800, shift - 1))}>−1s</button>
        <input
          className="slider"
          type="range"
          min="-1800"
          max="1800"
          value={shift}
          onChange={(e) => adjust(+e.target.value)}
          aria-label="Birth time offset in seconds"
        />
        <button onClick={() => adjust(Math.min(1800, shift + 1))}>+1s</button>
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
                <span key={n} className={"pill " + (a !== c ? "changed" : "")}>
                  D{n} · {a !== c ? signs[a] + " → " : ""}
                  {signs[c]}
                </span>
              );
            })}
        </div>
      )}
    </>
  );
}
