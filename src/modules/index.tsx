import {
  CalendarRange,
  ChartNoAxesColumn,
  Globe2,
  NotebookPen,
  SlidersHorizontal,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Journal } from "./Notebook";
import { store } from "../practice";
import type { Workspace } from "../workspace/useWorkspace";
import { StarTable } from "./Nakshatras";
import { Periods } from "./Dashas";
import { SearchTime } from "./Transits";
import { Strength } from "./Strength";
import { Rectification } from "./Rectification";

type Panel = {
  label: string;
  icon: LucideIcon;
  render: (desk: Workspace) => React.ReactNode;
};

// Each entry supplies its own navigation and content. Charts can accompany any panel.
type PanelId =
  | "stars"
  | "dashas"
  | "transits"
  | "strength"
  | "rectify"
  | "notebook";
export const panels: Record<PanelId, Panel> = {
  stars: {
    label: "Nakshatras",
    icon: Sparkles,
    render: (d) => <StarTable study={d.study} />,
  },
  dashas: {
    label: "Dashas",
    icon: CalendarRange,
    render: (d) => <Periods study={d.study} />,
  },
  transits: {
    label: "Transits",
    icon: Globe2,
    render: (d) => <SearchTime study={d.study} go={d.transit} />,
  },
  strength: {
    label: "Strength",
    icon: ChartNoAxesColumn,
    render: (d) => (
      <Strength
        study={d.study}
        bav={d.bav}
        create={() => d.dialog("Cast chart")}
      />
    ),
  },
  rectify: {
    label: "Rectify",
    icon: SlidersHorizontal,
    render: (d) => <Rectification desk={d} />,
  },
  notebook: {
    label: "Notebook",
    icon: NotebookPen,
    render: (d) => (
      <Journal
        id={d.row[0]}
        t={d.t}
        blind={d.blind}
        shift={d.shift}
        x={d.x}
        b={d.b}
        jump={d.setT}
        notes={d.notes}
        update={(v) => {
          store("journal", v);
          d.setNotes(v);
        }}
      />
    ),
  },
};
export type ModuleId = "charts" | PanelId;
export const panelIds = Object.keys(panels) as Array<keyof typeof panels>;
