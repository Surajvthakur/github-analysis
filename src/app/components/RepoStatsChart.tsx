"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { motion } from "framer-motion";
import { useId, useMemo, useState } from "react";
import { formatNumber } from "@/lib/format";

interface Repo {
  name: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
}

interface RepoStatsChartProps {
  repos: Repo[];
}

const COLORS = [
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#06b6d4",
  "#ef4444",
];

interface TooltipEntry {
  name?: string;
  value?: number;
  color?: string;
}

function RepoTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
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

export default function RepoStatsChart({ repos }: RepoStatsChartProps) {
  const [activeTab, setActiveTab] = useState<"stars" | "forks" | "combined">(
    "stars"
  );
  const rawId = useId();
  const idPrefix = rawId.replace(/:/g, "");

  const { topStars, topForks, combinedData } = useMemo(() => {
    const safeRepos = Array.isArray(repos) ? repos : [];

    const byStars = [...safeRepos]
      .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
      .slice(0, 10)
      .map((repo) => ({
        name:
          repo.name.length > 15
            ? `${repo.name.slice(0, 15)}...`
            : repo.name,
        stars: repo.stargazers_count || 0,
        forks: repo.forks_count || 0,
      }));

    const byForks = [...safeRepos]
      .sort((a, b) => (b.forks_count || 0) - (a.forks_count || 0))
      .slice(0, 10)
      .map((repo) => ({
        name:
          repo.name.length > 15
            ? `${repo.name.slice(0, 15)}...`
            : repo.name,
        stars: repo.stargazers_count || 0,
        forks: repo.forks_count || 0,
      }));

    const combined = byStars.slice(0, 8);

    return { topStars: byStars, topForks: byForks, combinedData: combined };
  }, [repos]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <div className="flex gap-2 mb-6 border-b border-gray-700">
        {(["stars", "forks", "combined"] as const).map((tab) => (
          <button
            type="button"
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 font-semibold transition-all ${
              activeTab === tab
                ? "border-b-2 border-blue-500 text-blue-400"
                : "text-gray-400 hover:text-gray-300"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="h-96">
        {activeTab === "stars" && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={topStars}
              margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#4b5563"
                opacity={0.3}
              />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fontSize: 12, fill: "#9ca3af" }}
              />
              <YAxis tick={{ fontSize: 12, fill: "#9ca3af" }} />
              <Tooltip content={<RepoTooltip />} />
              <Bar dataKey="stars" name="Stars" radius={[8, 8, 0, 0]}>
                {topStars.map((entry, index) => (
                  <Cell
                    key={`star-${entry.name}-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}

        {activeTab === "forks" && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={topForks}
              margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#4b5563"
                opacity={0.3}
              />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fontSize: 12, fill: "#9ca3af" }}
              />
              <YAxis tick={{ fontSize: 12, fill: "#9ca3af" }} />
              <Tooltip content={<RepoTooltip />} />
              <Bar dataKey="forks" name="Forks" radius={[8, 8, 0, 0]}>
                {topForks.map((entry, index) => (
                  <Cell
                    key={`fork-${entry.name}-${index}`}
                    fill={COLORS[(index + 2) % COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}

        {activeTab === "combined" && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={combinedData}
              margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
            >
              <defs>
                <linearGradient
                  id={`repoStars-${idPrefix}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient
                  id={`repoForks-${idPrefix}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#4b5563"
                opacity={0.3}
              />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fontSize: 12, fill: "#9ca3af" }}
              />
              <YAxis tick={{ fontSize: 12, fill: "#9ca3af" }} />
              <Tooltip content={<RepoTooltip />} />
              <Area
                type="monotone"
                dataKey="stars"
                name="Stars"
                stroke="#3b82f6"
                fillOpacity={1}
                fill={`url(#repoStars-${idPrefix})`}
              />
              <Area
                type="monotone"
                dataKey="forks"
                name="Forks"
                stroke="#8b5cf6"
                fillOpacity={1}
                fill={`url(#repoForks-${idPrefix})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </motion.div>
  );
}
