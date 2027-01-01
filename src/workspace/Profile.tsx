import {
  Plus,
  ChevronDown,
  Search,
  LayoutGrid,
  Eye,
  ArrowUpRight,
} from "lucide-react";
import type { Workspace } from "./useWorkspace";
export function Header({ desk }: { desk: Workspace }) {
  const { dialog } = desk;
  return (
    <header>
      <nav>
        <div className="logo">
          <svg
            width="33"
            height="33"
            viewBox="0 0 40 40"
            fill="none"
            stroke="currentColor"
          >
            <circle cx="20" cy="20" r="15" />
            <ellipse
              cx="20"
              cy="20"
              rx="7"
              ry="19"
              transform="rotate(45 20 20)"
            />
            <path
              d="M20 3L23 17 37 20 23 23 20 37 17 23 3 20 17 17Z"
              fill="currentColor"
            />
          </svg>
          AstroAcademia
        </div>

        <div className="line right">
          <button
            aria-label="Find chart"
            onClick={() => dialog("Chart library")}
          >
            <Search />
            <span>Find chart</span>
          </button>
          <button className="border" onClick={() => dialog("Cast chart")}>
            <Plus />
            New chart
          </button>
          <button className="primary" onClick={() => dialog("Tools")}>
            <LayoutGrid />
            Tools
          </button>
        </div>
      </nav>
    </header>
  );
}
export function Profile({ desk }: { desk: Workspace }) {
  const { blind, hide, row, dialog, readingTime, geo, custom, shift, pane } =
    desk;
  const [date, time] = readingTime.split(" ");
  const pretty = new Date(date + "T00:00Z").toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <div className="headline">
      <h1>
        <button onClick={() => dialog("Chart library")}>
          {blind ? "Anonymous chart" : row[1]}
          <ChevronDown />
        </button>
      </h1>
      {blind ? (
        <button className="on" onClick={() => hide(false)}>
          <Eye />
          Reveal identity
        </button>
      ) : (
        <div className="meta">
          {pretty} · {time.endsWith(":00") ? time.slice(0, 5) : time}{" "}
          {geo && !custom ? "local" : "UT"} · {row[5] || "Place unknown"}
          {row[7] && (
            <a
              href={row[7]}
              target="_blank"
              rel="noreferrer"
              aria-label="Birth record source"
              title={desk.reliability}
            >
              <ArrowUpRight />
            </a>
          )}
        </div>
      )}
      {shift !== 0 && (
        <button className="on" onClick={() => pane("rectify")}>
          Birth offset {shift}s
        </button>
      )}
    </div>
  );
}
