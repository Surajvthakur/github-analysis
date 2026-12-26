"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { motion } from "framer-motion";

interface SkillRadarChartProps {
  data: Array<{
    language: string;
    count: number;
    stars: number;
    forks: number;
  }>;
}

interface RadarTooltipPayload {
  name?: string;
  value?: number;
  color?: string;
  payload?: { language?: string };
}

function SkillRadarTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: RadarTooltipPayload[];
}) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-700">
      <p className="font-semibold mb-2 text-gray-100">
        {payload[0].payload?.language}
      </p>
      {payload.map((entry, index) => (
        <p
          key={`${entry.name}-${index}`}
          style={{ color: entry.color }}
          className="text-sm text-gray-200"
        >
          {entry.name}: {entry.value ?? 0}%
        </p>
      ))}
    </div>
  );
}

export default function SkillRadarChart({ data }: SkillRadarChartProps) {
  const sliced = Array.isArray(data) ? data.slice(0, 8) : [];
  if (sliced.length === 0) {
    return null;
  }

  const maxCount = Math.max(...sliced.map((d) => d.count || 0), 1);
  const maxStars = Math.max(...sliced.map((d) => d.stars || 0), 1);
  const maxForks = Math.max(...sliced.map((d) => d.forks || 0), 1);

  const radarData = sliced.map((item) => ({
    language: item.language,
    Repositories: Math.round(((item.count || 0) / maxCount) * 100),
    Stars: Math.round(((item.stars || 0) / maxStars) * 100),
    Forks: Math.round(((item.forks || 0) / maxForks) * 100),
  }));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <h3 className="text-xl font-bold mb-4 text-gray-100">
        Skill Distribution Radar
      </h3>
      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart
            data={radarData}
            margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
          >
            <PolarGrid stroke="#4b5563" />
            <PolarAngleAxis
              dataKey="language"
              tick={{ fontSize: 12, fill: "#9ca3af" }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={{ fontSize: 10, fill: "#9ca3af" }}
            />
            <Radar
              name="Repositories"
              dataKey="Repositories"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.6}
            />
            <Radar
              name="Stars"
              dataKey="Stars"
              stroke="#10b981"
              fill="#10b981"
              fillOpacity={0.6}
            />
            <Radar
              name="Forks"
              dataKey="Forks"
              stroke="#f59e0b"
              fill="#f59e0b"
              fillOpacity={0.6}
            />
            <Tooltip content={<SkillRadarTooltip />} />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
