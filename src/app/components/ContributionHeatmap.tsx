"use client";

import { useMemo } from "react";

export default function ContributionHeatmap({
  data,
}: {
  data: Record<string, number>;
}) {
  const safeData = data ?? {};

  const paddedDays = useMemo(() => {
    const now = new Date();
    const endUTC = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate()
    );
    const startUTC = endUTC - 90 * 86_400_000;
    const startDate = new Date(startUTC);

    const days = Array.from({ length: 91 }, (_, i) => {
      const d = new Date(startUTC + i * 86_400_000);
      return d.toISOString().slice(0, 10);
    });

    const paddingDays = startDate.getUTCDay();
    return [...Array<string | null>(paddingDays).fill(null), ...days];
  }, []);

  return (
    <div className="w-full overflow-x-auto">
      <div className="grid grid-rows-7 grid-flow-col gap-1 w-max">
        {paddedDays.map((key, idx) => {
          if (!key) {
            return <div key={`pad-${idx}`} className="w-4 h-4" />;
          }

          const count = safeData[key] || 0;
          const intensity =
            count === 0
              ? "bg-slate-800"
              : count < 3
                ? "bg-green-900"
                : count < 6
                  ? "bg-green-600"
                  : "bg-green-400";

          return (
            <div
              key={key}
              title={`${key}: ${count} commits`}
              className={`w-4 h-4 rounded ${intensity}`}
            />
          );
        })}
      </div>
    </div>
  );
}
