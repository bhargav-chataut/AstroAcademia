import { useState, useRef, useEffect } from "react";
import { panels, panelIds } from "../modules";
import { Library, Info, Eye, EyeOff, Dices, X } from "lucide-react";
import { utc, type Geo } from "../model";
import { bodies } from "../chart";
import { sky } from "../sky";
import { Finder } from "../practice";
import type { Workspace } from "./useWorkspace";
function LocationForm({
  create,
}: {
  create: (geo: Geo, time: number, label: string) => void;
}) {
  const [lat, setLat] = useState(""),
    [lon, setLon] = useState(""),
    [msg, info] = useState("");
  const [now, toggle] = useState(false);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const time = now ? Date.now() : utc(String(f.get("when")));
    const g: Geo = [+lat, +lon, 0];
    try {
      sky(time, g);
      create(
        g,
        time,
        now ? "Prashna" : String(f.get("name") || "Personal chart"),
      );
    } catch {
      info("Unsupported place or date. Check your inputs.");
    }
  }
  return (
    <>
      <h2>{now ? "Prashna" : "New chart"}</h2>
      <div className="line options">
        <button className={now ? "on" : ""} onClick={() => toggle(true)}>
          Prashna · Now
        </button>
        <button className={now ? "" : "on"} onClick={() => toggle(false)}>
          Enter birth time
        </button>
      </div>
      <form className="form" onSubmit={submit}>
        {!now && (
          <>
            <label>
              Chart name
              <input name="name" />
            </label>
            <label>
              Birth time in UTC
              <input
                type="datetime-local"
                step="1"
                required
                name="when"
                min="1600-01-01T00:00"
                max="2200-12-31T23:59"
              />
            </label>
          </>
        )}
        <label>
          Latitude · north positive
          <input
            required
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            min="-89"
            max="89"
            type="number"
            step="any"
          />
        </label>
        <label>
          Longitude · east positive
          <input
            required
            value={lon}
            onChange={(e) => setLon(e.target.value)}
            min="-180"
            max="180"
            type="number"
            step="any"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            if (!navigator.geolocation)
              return info("Enter coordinates manually.");
            info("Looking up location…");
            navigator.geolocation.getCurrentPosition(
              (p) => {
                setLat(String(p.coords.latitude));
                setLon(String(p.coords.longitude));
                info("");
              },
              () => info("Enter coordinates manually."),
            );
          }}
        >
          Use device location
        </button>
        <p>
          Locations stay in this browser. The chart lasts for this session.{" "}
          {msg}
        </p>
        <button className="primary">Cast chart</button>
      </form>
    </>
  );
}

export function Dialogs({ desk }: { desk: Workspace }) {
  const { modal, dialog, start, x, open, cast, only, isolate, clear } = desk;
  const pop = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (modal) pop.current?.showModal();
    else pop.current?.close();
  }, [modal]);
  return (
    <dialog
      aria-label={modal}
      ref={pop}
      onCancel={() => dialog("")}
      onClick={(e) => {
        if (e.target === pop.current) dialog("");
      }}
    >
      <div className="dialogbody">
        <div className="line">
          <span className="kicker">{modal}</span>
          <button
            aria-label="Close dialog"
            className="right"
            onClick={() => dialog("")}
          >
            <X />
          </button>
        </div>
        {modal === "Tools" && (
          <>
            <div className="tool-grid">
              {panelIds.map((id) => {
                const { icon: Icon, label, hint } = panels[id];
                return (
                  <button key={id} onClick={() => desk.pane(id)}>
                    <Icon />
                    <span>
                      {label}
                      <small>{hint}</small>
                    </span>
                  </button>
                );
              })}
              <button disabled={desk.picking} onClick={desk.random}>
                <Dices />
                <span>
                  {desk.picking ? "Opening…" : "Practice"}
                  <small>
                    {desk.aa.length
                      ? "Try an anonymous AA chart"
                      : "Try a timed historical chart"}
                  </small>
                </span>
              </button>
            </div>
            <div className="tool-links line wrap">
              <button
                onClick={() => {
                  desk.hide(!desk.blind);
                  dialog("");
                }}
              >
                {desk.blind ? <Eye /> : <EyeOff />}
                {desk.blind ? "Reveal identity" : "Hide identity"}
              </button>
              <a href="./library.html" target="_blank" rel="noopener">
                <Library />
                Library
              </a>
              <button onClick={() => dialog("Methods")}>
                <Info />
                Methods
              </button>
            </div>
          </>
        )}
        {modal === "Chart library" && (
          <Finder start={start} x={x} open={open} />
        )}
        {modal === "Cast chart" && <LocationForm create={cast} />}
        {modal === "Isolate planets" && (
          <>
            <p>Choose which natal placements to show.</p>
            <div className="line wrap">
              {x.map((v, i) => (
                <button
                  key={i}
                  className={only.includes(i) ? "on" : ""}
                  onClick={() => {
                    clear(false);
                    isolate(
                      only.includes(i)
                        ? only.filter((j) => j !== i)
                        : [...only, i],
                    );
                  }}
                >
                  {bodies[i]}
                </button>
              ))}
            </div>
            <div className="line options">
              <button onClick={() => isolate([])}>Show all</button>
              <button className="primary" onClick={() => dialog("")}>
                Done
              </button>
            </div>
          </>
        )}
        {modal === "Methods" && (
          <>
            <h2>Calculation notes</h2>
            <p>
              Archive positions use Lahiri from Swiss Ephemeris. Adjustments,
              current charts and transit searches use Vedaksha 11.2.1, Indian
              Official. Local clock offsets are held fixed during time
              experiments. Shadbala uses Placidus angular cusps. Dates are UT
              unless labeled local.
            </p>
            <p>
              Aspects use whole signs with special aspects for Mars, Jupiter and
              Saturn. Shared aspects exclude occupancy. Nodes have no assigned
              aspects. Conjunction means sharing a sign. Combustion uses Mars
              17°, Mercury 14° or 12° retrograde, Jupiter 11°, Venus 10° or 8°
              retrograde and Saturn 15°. Crowded cells abbreviate labels. The
              lens always describes D1.
            </p>
            <p>
              Source ratings are evidence categories. Timing results depend on
              the chosen convention and recorded time. Astrological
              interpretations are for study. Private notes and practice scores
              stay in this browser.
            </p>
            <a href="./engine-license.txt">Vedaksha · noncommercial license</a>
            <p>
              Historical data from{" "}
              <a href="https://opengauquelin.org/downloads">Open Gauquelin</a> ·
              normalized, grouped and computed positions under{" "}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/">
                CC BY-SA 4.0
              </a>
              . Featured profiles, when available, are private Astro-Databank
              research notes.
            </p>
          </>
        )}
      </div>
    </dialog>
  );
}
