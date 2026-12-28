import { useState } from "react";
import { iso, nak, year } from "../model";
import { stars, bodies } from "../chart";
import { ArrowDownToLine } from "lucide-react";
import type { Note } from "../practice";
export function Journal({
  id,
  t,
  blind,
  shift,
  notes,
  update,
  x,
  b,
  jump,
}: {
  id: string;
  t: number;
  blind: boolean;
  shift: number;
  notes: Note[];
  update: (v: Note[]) => void;
  x: number[];
  b: number;
  jump: (t: number) => void;
}) {
  const [kind, change] = useState("Prediction"),
    [confidence, rate] = useState(70),
    [star, choose] = useState(nak(x[1])),
    [message, notify] = useState("");
  const mine = notes.filter((v) => v.id === id && v.kind !== "Technique"),
    tech = notes.filter((v) => v.kind === "Technique");
  const judged = mine.filter(
    (v) => ["Hit", "Miss"].includes(v.outcome) && v.source.trim(),
  );
  function record(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const val = (k: string) => String(f.get(k) ?? "").trim();
    if (!val("title") || !val("reason"))
      return notify("Enter both the observation and supporting details.");
    const years = val("years");
    if (
      years &&
      years.split(",").some((a) => !/^\d{1,3}$/.test(a.trim()) || +a > 150)
    )
      return notify("Enter whole ages from 0 to 150, separated by commas.");
    update([
      {
        id,
        kind,
        created: new Date().toISOString(),
        title: val("title"),
        date: val("date"),
        reason: val("reason"),
        confidence,
        outcome: "Pending",
        source: "",
        blind,
        shift,
        key: Date.now(),
        star,
        years,
      },
      ...notes,
    ]);
    e.currentTarget.reset();
    notify("Entry recorded on this device.");
  }
  function patch(item: Note, v: Partial<Note>) {
    update(notes.map((a) => (a.key === item.key ? { ...a, ...v } : a)));
  }
  function backup() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(notes, null, 2)], { type: "application/json" }),
    );
    a.download = "AstroAcademia-journal.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  return (
    <>
      <div className="line options">
        {["Prediction", "Event", "Technique"].map((k) => (
          <button
            key={k}
            className={k === kind ? "on" : ""}
            onClick={() => {
              change(k);
              notify("");
            }}
          >
            {k}
          </button>
        ))}
        {!blind && (
          <button onClick={backup}>
            <ArrowDownToLine />
            Export journal
          </button>
        )}
      </div>
      <form className="form" key={kind} onSubmit={record}>
        <label>
          {kind === "Prediction"
            ? "What do you expect?"
            : kind === "Event"
              ? "Documented event"
              : "Technique name"}
          <input required name="title" />
        </label>
        {kind !== "Technique" ? (
          <label>
            {kind === "Prediction" ? "Target date" : "Event date"}
            <input
              required
              type="date"
              name="date"
              defaultValue={iso(t).slice(0, 10)}
            />
          </label>
        ) : (
          <label>
            Applies to
            <select value={star} onChange={(e) => choose(+e.target.value)}>
              {stars.map((s, i) => (
                <option value={i} key={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          {kind === "Event"
            ? "Evidence or reference"
            : kind === "Technique"
              ? "Rule, source and worked example"
              : "Reasoning"}
          <textarea required name="reason" />
        </label>
        {kind === "Prediction" && (
          <label>
            Confidence · {confidence}%
            <input
              type="range"
              value={confidence}
              onChange={(e) => rate(+e.target.value)}
            />
          </label>
        )}
        {kind === "Technique" && (
          <label>
            Optional activation ages
            <input name="years" placeholder="e.g. 18, 27, 36" />
          </label>
        )}
        <button className="primary">Record {kind.toLowerCase()}</button>
        <small role="status">{message}</small>
      </form>
      {blind ? (
        <p>Earlier entries and outcome scoring are hidden until reveal.</p>
      ) : (
        <>
          <h3>
            {kind === "Technique"
              ? "Technique library"
              : kind === "Event"
                ? "Event timeline"
                : "Prediction log"}
          </h3>
          {kind === "Prediction" && (
            <p>
              {judged.length
                ? judged.filter((a) => a.outcome === "Hit").length +
                  " / " +
                  judged.length +
                  " correct with an evidence reference."
                : "No scored predictions yet."}{" "}
              Only hits and misses with a source count. Evidence is
              self-reviewed.
            </p>
          )}
          {(kind === "Technique"
            ? tech
            : mine
                .filter((a) => a.kind === kind)
                .sort((a, b) => a.date.localeCompare(b.date))
          ).map((a) => (
            <div className="entry" key={a.key}>
              <b>{a.title}</b>{" "}
              {a.date && (
                <button onClick={() => jump(Date.parse(a.date + "T12:00:00Z"))}>
                  {a.date}
                </button>
              )}
              <p>{a.reason}</p>
              {kind === "Technique" ? (
                <>
                  <small>
                    {stars[a.star]} ·{" "}
                    {x
                      .flatMap((v, i) => (nak(v) === a.star ? [bodies[i]] : []))
                      .join(", ") || "No placements"}
                  </small>
                  {a.years &&
                    a.years.split(",").map((y) => (
                      <button
                        key={y}
                        onClick={() => jump(b + year * Number(y))}
                      >
                        Age {y}
                      </button>
                    ))}
                </>
              ) : (
                <small>
                  Logged {a.created.slice(0, 10)} · {a.blind ? "Blind" : "Open"}{" "}
                  · Offset {a.shift}s
                </small>
              )}
              {kind === "Prediction" && (
                <div className="line wrap">
                  <small>{a.confidence}% confidence</small>
                  <input
                    aria-label="Outcome evidence"
                    placeholder="Independent source / URL"
                    value={a.source}
                    onChange={(e) => patch(a, { source: e.target.value })}
                  />
                  <select
                    aria-label="Outcome"
                    value={a.outcome}
                    onChange={(e) => patch(a, { outcome: e.target.value })}
                  >
                    {["Pending", "Hit", "Miss", "Inconclusive"].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </div>
              )}
              <button
                onClick={() => {
                  if (confirm("Delete this journal entry?"))
                    update(notes.filter((v) => v.key !== a.key));
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </>
      )}
    </>
  );
}
