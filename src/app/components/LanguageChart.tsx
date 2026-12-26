"use client";

import { motion } from "framer-motion";

const COLORS = [
  { start: "#facc15", end: "#f97316" },
  { start: "#3b82f6", end: "#6366f1" },
  { start: "#22c55e", end: "#16a34a" },
  { start: "#06b6d4", end: "#0ea5e9" },
  { start: "#a855f7", end: "#ec4899" },
  { start: "#f43f5e", end: "#e11d48" },
  { start: "#14b8a6", end: "#0d9488" },
  { start: "#f59e0b", end: "#d97706" },
  { start: "#8b5cf6", end: "#7c3aed" },
  { start: "#ef4444", end: "#dc2626" },
];

interface DataItem {
  name: string;
  value: number;
}

export default function LanguageChart({ data }: { data: DataItem[] }) {
  const safeData = Array.isArray(data) ? data : [];
  const total = safeData.reduce((sum, d) => sum + (d.value || 0), 0);
  const sortedData = [...safeData]
    .sort((a, b) => (b.value || 0) - (a.value || 0))
    .slice(0, 10);
  const maxValue = Math.max(sortedData[0]?.value || 0, 1);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      className="h-96 w-full overflow-y-auto space-y-3 pr-2"
    >
      {sortedData.map((item, index) => {
        const val = item.value || 0;
        const percentage = total > 0 ? (val / total) * 100 : 0;
        const barWidth = (val / maxValue) * 100;
        const color = COLORS[index % COLORS.length];

        return (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            className="group"
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{
                    background: `linear-gradient(135deg, ${color.start}, ${color.end})`,
                  }}
                />
                <span className="font-medium text-sm text-gray-200">
                  {item.name}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span>{val} repos</span>
                <span className="text-blue-400 font-semibold">
                  {percentage.toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="relative h-6 bg-gray-800/50 rounded-lg overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${barWidth}%` }}
                transition={{
                  delay: index * 0.05 + 0.2,
                  duration: 0.5,
                  ease: "easeOut",
                }}
                className="h-full rounded-lg relative overflow-hidden"
                style={{
                  background: `linear-gradient(90deg, ${color.start}, ${color.end})`,
                }}
              >
                <motion.div
                  className="absolute inset-0 opacity-30"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)",
                  }}
                  initial={{ x: "-100%" }}
                  animate={{ x: "100%" }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
              </motion.div>
              {barWidth > 20 && (
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-bold text-white/90">
                  {val}
                </span>
              )}
            </div>
          </motion.div>
        );
      })}

      {sortedData.length === 0 && (
        <div className="flex items-center justify-center h-full text-gray-400 text-sm">
          No language data available
        </div>
      )}
    </motion.div>
  );
}
