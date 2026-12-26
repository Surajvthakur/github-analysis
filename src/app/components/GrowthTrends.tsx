"use client";

import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { motion } from "framer-motion";
import { useId, useState } from "react";
import { formatNumber } from "@/lib/format";

interface GrowthTrendsProps {
  data: Array<{
    date: string;
    followers: number;
    stars: number;
    repos: number;
  }>;
}

interface GrowthTooltipEntry {
  name?: string;
  value?: number;
  color?: string;
}

function GrowthTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: GrowthTooltipEntry[];
  label?: string;
}) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-700">
      <p className="font-semibold mb-2 text-gray-100">{label}</p>
      {payload.map((entry, index) => (
        <p
          key={`${entry.name}-${index}`}
          style={{ color: entry.color }}
          className="text-sm text-gray-200"
        >
          {entry.name}: {formatNumber(entry.value)}
        </p>
      ))}
    </div>
  );
}

export default function GrowthTrends({ data }: GrowthTrendsProps) {
  const [view, setView] = useState<"line" | "area">("area");
  const rawId = useId();
  const idPrefix = rawId.replace(/:/g, "");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-xl font-bold text-gray-100">
          Estimated Growth Trajectory
        </h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView("line")}
            className={`px-3 py-1 rounded text-sm font-medium transition ${
              view === "line"
                ? "bg-blue-500 text-white"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            Line
          </button>
          <button
            type="button"
            onClick={() => setView("area")}
            className={`px-3 py-1 rounded text-sm font-medium transition ${
              view === "area"
                ? "bg-blue-500 text-white"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            Area
          </button>
        </div>
      </div>
      <p className="text-xs text-gray-400 mb-4">
        Illustrative projection from current totals (GitHub REST API does not
        provide historical snapshots).
      </p>

      <div className="h-80">
        {view === "line" ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#4b5563"
                opacity={0.3}
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                interval="preserveStartEnd"
              />
              <YAxis tick={{ fontSize: 12, fill: "#9ca3af" }} />
              <Tooltip content={<GrowthTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="followers"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                name="Followers"
              />
              <Line
                type="monotone"
                dataKey="stars"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                name="Stars"
              />
              <Line
                type="monotone"
                dataKey="repos"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                name="Repositories"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <defs>
                <linearGradient
                  id={`colorFollowers-${idPrefix}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient
                  id={`colorStars-${idPrefix}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
                <linearGradient
                  id={`colorRepos-${idPrefix}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#4b5563"
                opacity={0.3}
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                interval="preserveStartEnd"
              />
              <YAxis tick={{ fontSize: 12, fill: "#9ca3af" }} />
              <Tooltip content={<GrowthTooltip />} />
              <Legend />
              <Area
                type="monotone"
                dataKey="followers"
                stroke="#3b82f6"
                fillOpacity={1}
                fill={`url(#colorFollowers-${idPrefix})`}
                name="Followers"
              />
              <Area
                type="monotone"
                dataKey="stars"
                stroke="#f59e0b"
                fillOpacity={1}
                fill={`url(#colorStars-${idPrefix})`}
                name="Stars"
              />
              <Area
                type="monotone"
                dataKey="repos"
                stroke="#10b981"
                fillOpacity={1}
                fill={`url(#colorRepos-${idPrefix})`}
                name="Repositories"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </motion.div>
  );
}
