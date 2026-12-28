import { Activity } from "react";
import { createRoot } from "react-dom/client";
import { Compass } from "lucide-react";
import type { Row, Start } from "./model";
import { init } from "./sky";
import { get } from "./practice";
import { useWorkspace } from "./workspace/useWorkspace";
import { Header, Profile } from "./workspace/Profile";
import { StudyDate } from "./workspace/StudyDate";
import { Charts } from "./workspace/Charts";
import { Dialogs } from "./workspace/Dialogs";
import { panels, panelIds, type ModuleId } from "./modules";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/newsreader/latin-400.css";
import "./desk.css";
import "./workspace/navigation.css";

const navigation = { charts: { label: "Charts", icon: Compass }, ...panels };
function Desk({ start, initial }: { start: Start; initial: Row }) {
  const desk = useWorkspace(start, initial);
  const { tab, pane, row, showCharts, dialog } = desk;
  return (
    <>
      <Header desk={desk} />
      <main>
        <Profile desk={desk} />
        <nav className="modules" aria-label="Study modules">
          {(["charts", ...panelIds] as ModuleId[]).map((id) => {
            const { label, icon: Icon } = navigation[id];
            return (
              <button
                key={id}
                aria-pressed={tab === id}
                onClick={() => pane(id)}
              >
                <Icon />
                {label}
              </button>
            );
          })}
        </nav>
        <StudyDate desk={desk} />
        <div key={row[0]}>
          {(tab === "charts" || showCharts) && <Charts desk={desk} />}
          {panelIds.map((id) => {
            if (!desk.visited.includes(id)) return null;
            const panel = panels[id];
            return (
              <Activity key={id} mode={tab === id ? "visible" : "hidden"}>
                <section
                  className="module-body box body"
                  aria-label={panel.label}
                >
                  {panel.render(desk)}
                </section>
              </Activity>
            );
          })}
        </div>
        <footer>
          <span>
            Sidereal · Lahiri / Indian Official · Mean nodes · Whole signs
          </span>
          <button onClick={() => dialog("Methods")}>
            Methods &amp; sources
          </button>
        </footer>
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
