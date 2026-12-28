import { useState } from "react";
import { Maximize2, X } from "lucide-react";
import { division, sign, signs, bodies, angle } from "./chart";
import { mod, names, short, aspects, status, lords } from "./model";
const cells = [
  "100,100 200,0 300,100 200,200",
  "0,0 200,0 100,100",
  "0,0 100,100 0,200",
  "0,200 100,100 200,200 100,300",
  "0,200 100,300 0,400",
  "0,400 100,300 200,400",
  "100,300 200,200 300,300 200,400",
  "200,400 300,300 400,400",
  "400,400 300,300 400,200",
  "200,200 300,100 400,200 300,300",
  "400,200 300,100 400,0",
  "200,0 400,0 300,100",
];
const centers = [
  [200, 100],
  [100, 34],
  [37, 100],
  [100, 200],
  [37, 300],
  [100, 366],
  [200, 300],
  [300, 366],
  [363, 300],
  [300, 200],
  [363, 100],
  [300, 34],
];
export type Controls = {
  focus: number;
  select: (v: number) => void;
  rotate: (v: number) => void;
  base: number;
  blank: boolean;
  only: number[];
  overlay: boolean;
  slow: boolean;
  double: boolean;
  scores: number[] | null;
};
export function Diagram({
  n,
  x,
  speed,
  go,
  ctl,
}: {
  n: number;
  x: number[];
  speed: number[];
  go: number[];
  ctl: Controls;
}) {
  const [zoom, setZoom] = useState(false);
  const {
    focus,
    select,
    rotate,
    base,
    blank,
    only,
    overlay,
    slow,
    double,
    scores,
  } = ctl;
  const points = x.map((v) => division(v, n)),
    lagna = points[9] == null ? 0 : sign(points[9]);
  const first =
    base === -1
      ? lagna
      : base < 10
        ? sign(points[base])
        : (lagna + base - 10) % 12;
  const watched = blank ? -1 : sign(points[focus]);
  const look = blank ? [] : aspects(focus, watched);
  const trans = n === 1 && overlay && !blank;
  const shared =
    trans && double
      ? aspects(4, sign(go[4])).filter((a) =>
          aspects(6, sign(go[6])).includes(a),
        )
      : [];
  return (
    <div
      className={"chart box " + (zoom ? "zoom" : "")}
      onKeyDown={(e) => {
        if (e.key === "Escape") setZoom(false);
      }}
    >
      <div className="labelrow">
        <div className="line">
          <strong className="dt">D{n}</strong>
          <h2>{names[n]}</h2>
        </div>
        <small>
          {base === -1
            ? x.length === 10
              ? signs[lagna] + " rising"
              : "Signs only"
            : "From " + signs[first]}
        </small>
        <button
          title={zoom ? "Close" : "Expand chart"}
          aria-label={zoom ? "Close" : "Expand D" + n}
          onClick={() => setZoom(!zoom)}
        >
          {zoom ? <X /> : <Maximize2 />}
        </button>
      </div>
      <svg
        className="map"
        viewBox="-3 -3 406 406"
        aria-label={"D" + n + " " + names[n]}
      >
        <rect width="400" height="400" fill="#101a25" rx="3" />
        {cells.map((polygon, i) => {
          const s = (first + i) % 12,
            [cx, cy] = centers[i],
            house = (s - lagna + 12) % 12;
          const tags = blank
            ? []
            : points.flatMap((v, j) =>
                sign(v) === s && (!only.length || only.includes(j))
                  ? [{ p: j, v, t: false }]
                  : [],
              );
          if (trans)
            go.forEach((v, j) => {
              if (sign(v) === s && (!slow || [4, 6, 7, 8].includes(j)))
                tags.push({ p: j, v, t: true });
            });
          const active = s === watched,
            lit = look.includes(s),
            mutual = shared.includes(s);
          const multi = tags.length > 3,
            compact = tags.length > 2;
          const lines = multi ? Math.ceil(tags.length / 3) : tags.length;
          const spacing = lines > 4 ? 10 : lines > 3 ? 12 : 15;
          const top = cy - (lines * spacing) / 2 + 3;
          const score = !blank && n === 1 && scores ? scores[s] : null;
          return (
            <g
              key={s}
              className={
                "cell " +
                (active ? "hot" : lit ? "lit" : "") +
                (mutual ? " mutual" : "")
              }
            >
              <polygon
                points={polygon}
                tabIndex={0}
                role="button"
                aria-label={"Rotate to " + signs[s]}
                onClick={() => rotate(10 + house)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") rotate(10 + house);
                }}
              />
              {!blank && lords[s] === focus && (
                <circle
                  cx={cx - (score != null ? 27 : 17)}
                  cy={top - 3}
                  r="2"
                  fill="#f0c782"
                  pointerEvents="none"
                />
              )}
              <text x={cx} y={top} className="sign">
                {signs[s].slice(0, 3).toUpperCase()}
                {score != null ? " · " + score : ""}
              </text>
              {tags.map(({ p, v, t }, k) => {
                const flags = status(x, speed, p),
                  symbol = t
                    ? ""
                    : (flags.includes("Combust") ? "*" : "") +
                      (flags.includes("Retrograde") ? "℞" : "");
                const col = multi
                  ? ((k % 3) -
                      (Math.min(3, tags.length - 3 * Math.floor(k / 3)) - 1) /
                        2) *
                    18
                  : 0;
                const row = multi ? Math.floor(k / 3) : k;
                return (
                  <text
                    key={k}
                    className={
                      "tag " +
                      (t
                        ? "transit"
                        : p === focus
                          ? "selected"
                          : p === lords[watched]
                            ? "dispositor"
                            : "")
                    }
                    x={cx + col}
                    y={top + (row + 1) * spacing}
                    fontSize={multi ? 10 : compact ? 12 : 13}
                    onClick={() => !t && select(p)}
                    onDoubleClick={() => !t && rotate(p === 9 ? -1 : p)}
                  >
                    <title>
                      {(t ? "Transit " : "") +
                        bodies[p] +
                        " · " +
                        angle(v) +
                        (t ? "" : " " + flags.join(", "))}
                    </title>
                    {short[p]}
                    {symbol}
                    {!multi && n === 1 && p !== 9 ? (
                      <tspan fontSize="10"> {Math.floor(v % 30)}°</tspan>
                    ) : null}
                  </text>
                );
              })}
            </g>
          );
        })}
        <path
          d="M200 190L210 200 200 210 190 200Z"
          fill="#16202d"
          stroke="#a68b60"
        />
        <path
          d="M200 194L201 199 206 200 201 201 200 206 199 201 194 200 199 199Z"
          fill="#ecc58a"
        />
      </svg>
    </div>
  );
}
