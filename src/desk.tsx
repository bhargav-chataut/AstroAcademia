import { Activity, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { X } from "lucide-react";
import type { Row, Start } from "./model";
import { init } from "./sky";
import { get } from "./practice";
import { useWorkspace } from "./workspace/useWorkspace";
import { Header, Profile } from "./workspace/Profile";
import { StudyDate } from "./workspace/StudyDate";
import { Charts } from "./workspace/Charts";
import { Dialogs } from "./workspace/Dialogs";
import { panels, panelIds } from "./modules";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/newsreader/latin-400.css";
import "./desk.css";
import "./workspace/navigation.css";

function Desk({ start, initial }: { start: Start; initial: Row }) {
  const desk = useWorkspace(start, initial);
  const { row, tab, pane } = desk;
  const panel = useRef<HTMLDivElement>(null);
  const active = tab !== "charts";
  useEffect(() => {
    if (active && panel.current) {
      panel.current.scrollTop = 0;
      panel.current.focus({ preventScroll: true });
      if (window.innerWidth <= 920)
        panel.current.scrollIntoView({ block: "nearest" });
    }
  }, [tab]);
  return (
    <>
      <Header desk={desk} />
      <main>
        <Profile desk={desk} />
        <div className={active ? "stage paired" : "stage"} key={row[0]}>
          <Charts desk={desk} />
          <div
            className="study-panel box"
            hidden={!active}
            ref={panel}
            tabIndex={-1}
            onKeyDown={(e) => {
              if (e.key === "Escape") pane("charts");
            }}
          >
            {active && (
              <div className="line panel-title">
                <select
                  aria-label="Study tool"
                  value={tab}
                  onChange={(e) => pane(e.target.value as keyof typeof panels)}
                >
                  {panelIds.map((id) => (
                    <option key={id} value={id}>
                      {panels[id].label}
                    </option>
                  ))}
                </select>
                <button
                  className="right"
                  aria-label="Close tool"
                  onClick={() => pane("charts")}
                >
                  <X />
                </button>
              </div>
            )}
            {active &&
              tab !== "stars" &&
              tab !== "strength" &&
              tab !== "rectify" && <StudyDate desk={desk} />}
            {panelIds.map(
              (id) =>
                desk.visited.includes(id) && (
                  <Activity key={id} mode={tab === id ? "visible" : "hidden"}>
                    <section aria-label={panels[id].label}>
                      {panels[id].render(desk)}
                    </section>
                  </Activity>
                ),
            )}
          </div>
        </div>
      </main>
      <Dialogs desk={desk} />
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
Promise.all([get<Start>("start"), init()])
  .then(([start]) => {
    let r = start.featured[0] ?? start.first;
    try {
      const selected = JSON.parse(
        sessionStorage.getItem("astro.open") || "null",
      );
      sessionStorage.removeItem("astro.open");
      if (selected && selected[4] && selected[9] != null) r = selected;
    } catch {}
    root.render(<Desk start={start} initial={r} />);
  })
  .catch(() =>
    root.render(
      <p>
        Unable to load the calculation engine or chart data.{" "}
        <a href="./library.html">Open the original library</a>
      </p>,
    ),
  );
