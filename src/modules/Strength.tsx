import { strength } from "../sky";
import { bodies, signs } from "../chart";
import { Table, type Study } from "../tools";
export function Strength({
  study,
  bav,
  create,
}: {
  study: Study;
  bav: number[][];
  create: () => void;
}) {
  if (!study.geo)
    return (
      <>
        <h2>Birth coordinates needed</h2>
        <p>
          This record has no coordinates. Choose a chart with a known birth
          location or enter one to calculate Shadbala and Ashtakavarga.
        </p>
        <button className="border" onClick={create}>
          New chart
        </button>
      </>
    );
  let data: ReturnType<typeof strength> | null = null;
  try {
    data = strength(study.b, study.geo);
  } catch {}
  return (
    <>
      <h3>Shadbala · Virupas</h3>
      {data ? (
        <Table
          head={[
            "Graha",
            "Sthana",
            "Dig",
            "Kala",
            "Cheshta",
            "Naisargika",
            "Drik",
            "Total",
          ]}
          rows={data.map(([p, ...v]) => [p, ...v.map((a) => a.toFixed(1))])}
        />
      ) : (
        <p>Unavailable for this location and time.</p>
      )}
      <h3>Ashtakavarga · Bindus</h3>
      <Table
        head={["Table", ...signs.map((s) => s.slice(0, 3)), "Total"]}
        rows={bav.map((r, i) => [
          i ? bodies[i - 1] : "SAV",
          ...r,
          r.reduce((a, b) => a + b, 0),
        ])}
      />
    </>
  );
}
