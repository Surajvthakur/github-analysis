"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { formatDateUTC } from "@/lib/format";

interface EnhancedHeatmapProps {
  data: Record<string, number>;
}

export default function EnhancedHeatmap({ data }: EnhancedHeatmapProps) {
  const safeData = useMemo(() => data ?? {}, [data]);
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const weeks = useMemo(() => {
    const now = new Date();
    const endUTC = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate()
    );
    const rawStart = new Date(endUTC - 364 * 86_400_000);
    const startUTC = rawStart.getTime() - rawStart.getUTCDay() * 86_400_000;

    const totalDays = Math.floor((endUTC - startUTC) / 86_400_000) + 1;
    const days = Array.from({ length: totalDays }, (_, i) =>
      new Date(startUTC + i * 86_400_000).toISOString().slice(0, 10)
    );

    const grouped: (string | null)[][] = [];
    let currentWeek: (string | null)[] = [];

    days.forEach((day) => {
      if (currentWeek.length === 7) {
        grouped.push(currentWeek);
        currentWeek = [];
      }
      currentWeek.push(day);
    });

    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    grouped.push(currentWeek);

    return grouped;
  }, []);

  const maxCount = useMemo(() => {
    const values = Object.values(safeData);
    return values.reduce((max, val) => (val > max ? val : max), 1);
  }, [safeData]);

  function getIntensity(count: number): string {
    if (count === 0) return "bg-gray-800";
    const intensity = count / maxCount;
    if (intensity < 0.25) return "bg-green-900";
    if (intensity < 0.5) return "bg-green-700";
    if (intensity < 0.75) return "bg-green-600";
    return "bg-green-500";
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-100">
          Contribution Heatmap (Last Year, UTC)
        </h3>

        <div className="flex items-center gap-2 text-sm text-gray-400">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded bg-gray-800" />
            <div className="w-3 h-3 rounded bg-green-900" />
            <div className="w-3 h-3 rounded bg-green-700" />
            <div className="w-3 h-3 rounded bg-green-600" />
            <div className="w-3 h-3 rounded bg-green-500" />
          </div>
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="flex gap-1 p-4 bg-gray-900 rounded-xl border border-gray-700 w-max">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {week.map((key, dayIndex) => {
                if (!key) {
                  return <div key={`pad-${weekIndex}-${dayIndex}`} className="w-3 h-3" />;
                }

                const count = safeData[key] || 0;
                const isHovered = hoveredDay === key;
                const isSelected = selectedDay === key;

                return (
                  <motion.div
                    key={key}
                    onMouseEnter={() => setHoveredDay(key)}
                    onMouseLeave={() => setHoveredDay(null)}
                    onClick={() =>
                      setSelectedDay(selectedDay === key ? null : key)
                    }
                    whileHover={{ scale: 1.3, zIndex: 10 }}
                    whileTap={{ scale: 1.1 }}
                    className={`w-3 h-3 rounded cursor-pointer transition-all ${getIntensity(
                      count
                    )} ${
                      isHovered || isSelected
                        ? "ring-2 ring-blue-500 ring-offset-2 ring-offset-gray-900"
                        : ""
                    }`}
                    title={`${formatDateUTC(`${key}T00:00:00Z`)}: ${count} contribution${
                      count !== 1 ? "s" : ""
                    }`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {selectedDay && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-4 bg-blue-900/20 rounded-lg border border-blue-800"
        >
          <p className="text-sm font-semibold text-blue-100">
            {formatDateUTC(`${selectedDay}T00:00:00Z`, {
              weekday: "long",
              month: "long",
              day: "2-digit",
              year: "numeric",
            })}
          </p>
          <p className="text-sm text-blue-300">
            {safeData[selectedDay] || 0} contribution
            {(safeData[selectedDay] || 0) !== 1 ? "s" : ""}
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
