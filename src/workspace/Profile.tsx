import {
  Library,
  Plus,
  Info,
  ChevronDown,
  ArrowUpRight,
  Search,
  Eye,
  EyeOff,
  Dices,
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
          <a
            href="./library.html"
            target="_blank"
            rel="noopener"
            title="Open library in a new tab"
          >
            <Library />
            Library
          </a>
          <button
            onClick={() => dialog("Cast chart")}
            className="border"
            title="Prashna or birth chart"
          >
            <Plus />
            New chart
          </button>
          <button
            className="info"
            aria-label="Calculation notes"
            onClick={() => dialog("Methods")}
          >
            <Info />
          </button>
        </div>{" "}
      </nav>
    </header>
  );
}
export function Profile({ desk }: { desk: Workspace }) {
  const {
    blind,
    hide,
    row,
    dialog,
    reliability,
    readingTime,
    geo,
    custom,
    random,
    picking,
    aa,
  } = desk;
  return (
    <div className="headline">
      <div>
        <div className="line titleline">
          <button className="who" onClick={() => dialog("Chart library")}>
            <h1>{blind ? "Anonymous chart" : row[1]}</h1>
            <ChevronDown />
          </button>
          <span className={"rating " + (row[6] === "AA" ? "safe" : "")}>
            {reliability}
          </span>
        </div>
        <div className="meta">
          {blind ? (
            "Identity hidden"
          ) : (
            <>
              {row[2].replaceAll("-", " ")} <i /> {readingTime}{" "}
              {geo && !custom ? "local" : "UT"} <i />{" "}
              {row[5] || "Place unknown"}{" "}
              {row[7] && (
                <a
                  title="Open source"
                  href={row[7]}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ArrowUpRight />
                </a>
              )}
            </>
          )}
        </div>
      </div>
      <div className="line wrap">
        <button className="border" onClick={() => dialog("Chart library")}>
          <Search />
          Find chart
        </button>
        <button className="border" onClick={() => hide(!blind)}>
          {blind ? <Eye /> : <EyeOff />}
          {blind ? "Reveal" : "Hide identity"}
        </button>
        <button
          className="primary"
          onClick={random}
          disabled={picking}
          title={
            aa.length ? "Random AA chart" : "Random timed historical chart"
          }
        >
          <Dices />
          {picking ? "Opening…" : "Practice"}
        </button>{" "}
      </div>
    </div>
  );
}
