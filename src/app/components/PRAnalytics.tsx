"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { motion } from "framer-motion";

interface PRAnalyticsProps {
  open: number;
  closed: number;
  merged: number;
  avgMergeTime: number;
}

function PRTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number }>;
}) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-700">
      <p className="font-semibold text-gray-100 mb-1">{payload[0].name}</p>
      <p className="text-sm text-gray-200">Count: {payload[0].value ?? 0}</p>
    </div>
  );
}

export default function PRAnalytics({
  open,
  closed,
  merged,
  avgMergeTime,
}: PRAnalyticsProps) {
  const safeOpen = open ?? 0;
  const safeClosed = closed ?? 0;
  const safeMerged = merged ?? 0;
  const safeAvgMergeTime =
    typeof avgMergeTime === "number" && Number.isFinite(avgMergeTime)
      ? avgMergeTime
      : 0;

  const totalPRs = safeOpen + safeClosed + safeMerged;
  const completedPRs = safeMerged + safeClosed;
  const mergeRate =
    completedPRs > 0 ? Math.round((safeMerged / completedPRs) * 100) : 0;

  const chartData = [
    { name: "Open", value: safeOpen, color: "#3b82f6" },
    { name: "Merged", value: safeMerged, color: "#10b981" },
    { name: "Closed", value: safeClosed, color: "#ef4444" },
  ].filter((item) => item.value > 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <h3 className="text-xl font-bold mb-4 text-gray-100">
        Pull Request Analytics
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="h-64">
          {totalPRs === 0 ? (
            <div className="h-full flex items-center justify-center text-gray-400">
              No pull requests recorded.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<PRTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-gray-900/50 border border-gray-700">
            <p className="text-sm text-gray-400 mb-1">Total PRs</p>
            <p className="text-2xl font-bold text-gray-100">{totalPRs}</p>
          </div>
          <div className="p-4 rounded-lg bg-gray-900/50 border border-gray-700">
            <p className="text-sm text-gray-400 mb-1">
              Merge Rate (closed + merged)
            </p>
            <p className="text-2xl font-bold text-green-400">{mergeRate}%</p>
          </div>
          <div className="p-4 rounded-lg bg-gray-900/50 border border-gray-700">
            <p className="text-sm text-gray-400 mb-1">Avg Merge Time</p>
            <p className="text-2xl font-bold text-blue-400">
              {safeAvgMergeTime.toFixed(1)} days
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
