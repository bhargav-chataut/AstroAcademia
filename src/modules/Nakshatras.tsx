import { useState } from "react";
import {
  karakas,
  starChain,
  pada,
  vim,
  nak,
  tara,
  mod,
  pushkara,
} from "../model";
import { bodies, signs, sign, angle, mansion, division, stars } from "../chart";
import { Table, type Study } from "../tools";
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
