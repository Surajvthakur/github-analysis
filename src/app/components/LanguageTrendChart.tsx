"use client";

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import { motion } from "framer-motion";
import { formatNumber } from "@/lib/format";

interface LanguageTrendChartProps {
  repos: Array<{
    language: string | null;
    stargazers_count: number;
    created_at?: string;
  }>;
}

const COLORS = [
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#06b6d4",
  "#ef4444",
  "#84cc16",
  "#f97316",
  "#6366f1",
];

interface TooltipEntry {
  name?: string;
  value?: number;
  color?: string;
}

function LanguagePerfTooltip({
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

export default function LanguageTrendChart({ repos }: LanguageTrendChartProps) {
  const safeRepos = Array.isArray(repos) ? repos : [];
  const languageData: Record<string, { count: number; stars: number }> = {};

  safeRepos.forEach((repo) => {
    if (!repo.language) return;
    if (!languageData[repo.language]) {
      languageData[repo.language] = { count: 0, stars: 0 };
    }
    languageData[repo.language].count++;
    languageData[repo.language].stars += repo.stargazers_count || 0;
  });

  const chartData = Object.entries(languageData)
    .map(([language, data]) => ({
      language,
      repositories: data.count,
      stars: data.stars,
    }))
    .sort((a, b) => b.repositories - a.repositories)
    .slice(0, 10);

  if (chartData.length === 0) {
    return (
      <div className="w-full h-80 flex items-center justify-center text-gray-400">
        No language performance data available.
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <h3 className="text-xl font-bold mb-4 text-gray-100">
        Language Performance
      </h3>
      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#4b5563"
              opacity={0.3}
            />
            <XAxis
              dataKey="language"
              angle={-45}
              textAnchor="end"
              height={80}
              tick={{ fontSize: 12, fill: "#9ca3af" }}
            />
            <YAxis yAxisId="left" tick={{ fontSize: 12, fill: "#9ca3af" }} />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 12, fill: "#9ca3af" }}
            />
            <Tooltip content={<LanguagePerfTooltip />} />
            <Legend />
            <Bar
              yAxisId="left"
              dataKey="repositories"
              fill="#3b82f6"
              radius={[8, 8, 0, 0]}
              name="Repositories"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${entry.language}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Bar>
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="stars"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ r: 5 }}
              activeDot={{ r: 7 }}
              name="Total Stars"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
