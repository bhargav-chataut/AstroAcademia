import type { Geo } from "./model";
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
