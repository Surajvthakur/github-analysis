"use client";

import { motion } from "framer-motion";
import {
  ScatterChart,
  Scatter,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ZAxis,
} from "recharts";
import { formatNumber } from "@/lib/format";

interface Language {
  name?: string;
  language?: string;
  repoCount: number;
  totalBytes?: number;
  totalStars?: number;
  percentage?: number;
}

interface LanguageTrendChartProps {
  languages: Language[];
}

interface ScatterPoint {
  name: string;
  x: number;
  y: number;
  rawStars: number;
  share: number;
  color: string;
}

const COLORS = [
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#06b6d4",
  "#f43f5e",
  "#a855f7",
  "#14b8a6",
  "#f97316",
  "#6366f1",
  "#84cc16",
  "#22c55e",
  "#eab308",
  "#ef4444",
  "#0ea5e9",
  "#d946ef",
  "#facc15",
  "#2dd4bf",
  "#fb923c",
];

function ScatterTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ScatterPoint }>;
}) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 shadow-xl">
      <p className="font-bold text-white mb-2">{data.name}</p>
      <p className="text-sm text-gray-300">
        Repositories:{" "}
        <span className="font-semibold text-blue-400">
          {formatNumber(data.x)}
        </span>
      </p>
      <p className="text-sm text-gray-300">
        Total Stars:{" "}
        <span className="font-semibold text-purple-400">
          {formatNumber(data.rawStars)}
        </span>
      </p>
      <p className="text-sm text-gray-300">
        Share:{" "}
        <span className="font-semibold text-green-400">
          {data.share.toFixed(2)}%
        </span>
      </p>
    </div>
  );
}

export default function LanguageTrendChart({
  languages,
}: LanguageTrendChartProps) {
  if (!Array.isArray(languages) || languages.length === 0) {
    return (
      <div className="p-8 text-center text-gray-400">
        No language data available.
      </div>
    );
  }

  const validLanguages = languages.filter(
    (lang) => lang && (lang.name || lang.language)
  );
  const totalRepos = validLanguages.reduce(
    (sum, lang) => sum + (lang.repoCount || 0),
    0
  );

  const scatterData: ScatterPoint[] = validLanguages
    .slice(0, 20)
    .map((lang, i) => {
      const repoCount = lang.repoCount || 0;
      const totalStars = lang.totalStars || 0;
      const share =
        typeof lang.percentage === "number"
          ? lang.percentage
          : totalRepos > 0
            ? (repoCount / totalRepos) * 100
            : 0;

      return {
        name: lang.name || lang.language || "Unknown",
        x: repoCount,
        y: totalStars / 1000,
        rawStars: totalStars,
        share,
        color: COLORS[i % COLORS.length],
      };
    });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="p-4"
    >
      <ResponsiveContainer width="100%" height={480}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 60 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            type="number"
            dataKey="x"
            name="Repository Count"
            stroke="#9ca3af"
            label={{
              value: "Repository Count",
              position: "bottom",
              offset: 40,
              style: { fill: "#9ca3af", fontSize: 14, fontWeight: 600 },
            }}
            tick={{ fill: "#9ca3af" }}
          />
          <YAxis
            type="number"
            dataKey="y"
            name="Total Stars (K)"
            stroke="#9ca3af"
            label={{
              value: "Total Stars (K)",
              angle: -90,
              position: "insideLeft",
              style: { fill: "#9ca3af", fontSize: 14, fontWeight: 600 },
            }}
            tick={{ fill: "#9ca3af" }}
          />
          <ZAxis type="number" dataKey="share" range={[180, 1800]} />
          <Tooltip
            content={<ScatterTooltip />}
            cursor={{ strokeDasharray: "3 3" }}
          />
          <Scatter data={scatterData} shape="circle">
            {scatterData.map((entry, index) => (
              <Cell key={`cell-${entry.name}-${index}`} fill={entry.color} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>

      <div className="mt-6 flex flex-wrap gap-4 justify-center">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-linear-to-r from-blue-500 to-purple-500" />
          <span className="text-xs text-gray-400">
            Bubble size = Share of top repositories
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-1 bg-gray-500" />
          <span className="text-xs text-gray-400">
            X-axis = Repository count
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1 h-4 bg-gray-500" />
          <span className="text-xs text-gray-400">
            Y-axis = Total stars (thousands)
          </span>
        </div>
      </div>
    </motion.div>
  );
}
