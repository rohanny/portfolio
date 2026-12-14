import { memo, useEffect, useMemo, useState } from "react";
import snapshot from "@/data/github-contributions.json";

type Contribution = { date: string; count: number; level: number };

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LEVELS = [0, 1, 2, 3, 4];
const LEVEL_CLASSES = [
  "bg-[#e8e5dd] dark:bg-[#34332f]",
  "bg-[#f6c6a6] dark:bg-[#70402f]",
  "bg-[#ed9565] dark:bg-[#ac5634]",
  "bg-[#ce6034] dark:bg-[#e77d4d]",
  "bg-[#923919] dark:bg-[#ffb786]",
];
const snapshotDays = snapshot as Contribution[];

function utcDate(date: Date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export const GithubActivity = memo(function GithubActivity() {
  const [contributions, setContributions] = useState(snapshotDays);
  const through = contributions.at(-1)!.date;

  const throughLabel = new Date(through).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });

  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch("https://github-contributions-api.jogruber.de/v4/rohanny?y=last", {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const days: Contribution[] = (await response.json()).contributions;
        if (Array.isArray(days) && days.length >= 365 &&
            days.every(day => /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
              Number.isInteger(day.count) && day.count >= 0 && LEVELS.includes(day.level)) &&
            days.at(-1)!.date >= snapshotDays.at(-1)!.date) {
          setContributions(days);
        }
      } catch {
        // The bundled calendar remains available offline.
      }
    }
    void refresh();
    return () => controller.abort();
  }, []);

  const { weeks, monthLabels, total } = useMemo(() => {
    const now = new Date(through);
    const today = utcDate(now);
    const firstVisibleDay = today - 364 * DAY_MS;
    const firstDate = new Date(firstVisibleDay);
    const gridStart = utcDate(firstDate) - firstDate.getUTCDay() * DAY_MS;
    const lastDate = new Date(today);
    const gridEnd = today + (6 - lastDate.getUTCDay()) * DAY_MS;
    const dataByDate = new Map(contributions.map((item) => [item.date, item]));
    const allDays: Contribution[] = [];
    let snapshotTotal = 0;

    for (let timestamp = gridStart; timestamp <= gridEnd; timestamp += DAY_MS) {
      const date = new Date(timestamp);
      const isoDate = date.toISOString().slice(0, 10);
      const item = dataByDate.get(isoDate);
      const isInRange = timestamp >= firstVisibleDay && timestamp <= today;
      const day = timestamp > today
        ? { date: isoDate, count: 0, level: -1 }
        : item ?? { date: isoDate, count: 0, level: 0 };

      if (isInRange) snapshotTotal += day.count;
      allDays.push(day);
    }

    const calendarWeeks: Contribution[][] = [];
    for (let index = 0; index < allDays.length; index += 7) {
      calendarWeeks.push(allDays.slice(index, index + 7));
    }

    const labels = Array.from({ length: 12 }, (_, index) => {
      const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + index, 1));
      const column = Math.max(0, Math.floor((utcDate(month) - gridStart) / (7 * DAY_MS)));
      return { label: MONTHS[month.getUTCMonth()], column };
    });

    return {
      weeks: calendarWeeks,
      monthLabels: labels,
      total: snapshotTotal,
    };
  }, [contributions, through]);

  return (
    <section id="github" aria-labelledby="github-activity-heading" className="scroll-mt-16 mt-10">
      <div className="mb-4 flex flex-nowrap items-center gap-3">
        <h2
          id="github-activity-heading"
          className="m-0 shrink-0 font-logo text-sm font-medium tracking-wide text-muted-foreground"
        >
          03 · GitHub activity
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>

      <div aria-label="GitHub contribution calendar for the last year" className="w-full">
        <div
          aria-hidden="true"
          className="grid w-full grid-cols-[repeat(53,minmax(0,1fr))] gap-x-[2px] pb-2 font-mono text-[9px] text-muted-foreground sm:text-[10px]"
        >
          {monthLabels.map(({ label, column }, index) => (
            <span key={`${label}-${index}`} className={index % 2 ? "hidden sm:block" : undefined} style={{ gridColumnStart: column + 1 }}>
              {label}
            </span>
          ))}
        </div>

        <div
          role="img"
          aria-label={`${total} contributions in the year through ${throughLabel}`}
          className="grid w-full grid-cols-[repeat(53,minmax(0,1fr))] gap-x-[2px]"
        >
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} style={{ animationDelay: weekIndex * 11 + "ms" }} className="grid min-w-0 grid-rows-7 gap-y-[2px]">
              {week.map((day) => (
                <span
                  key={day.date}
                  title={day.level < 0 ? undefined : `${day.count} contributions on ${day.date}`}
                  data-level={day.level}
                  className={[
                    "aspect-square min-w-0 rounded-[2px]",
                    day.level < 0 && "invisible",
                    LEVEL_CLASSES[day.level] ?? "border-transparent bg-transparent",
                  ].filter(Boolean).join(" ")}
                />
              ))}
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="m-0 font-sans text-xs text-muted-foreground">
            <strong className="font-medium text-foreground">{total}</strong> contributions in the year through {throughLabel}
          </p>
          <div aria-label="Contribution intensity: Less to More" className="flex items-center gap-1 font-logo text-[9px] text-muted-foreground sm:text-[10px]">
            <span className="mr-1">Less</span>
            {LEVELS.map((level) => (
              <i
                key={level}
                aria-hidden="true"
                data-level={level}
                className={`size-2 rounded-[2px] ${LEVEL_CLASSES[level]}`}
              />
            ))}
            <span className="ml-1">More</span>
          </div>
        </div>
      </div>
    </section>
  );
});
