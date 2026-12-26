"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { motion } from "framer-motion";

interface RadarComparisonProps {
  data: Array<Record<string, string | number>>;
  users: string[];
}

export default function RadarComparison({ data, users }: RadarComparisonProps) {
  if (!Array.isArray(users) || users.length < 2) {
    return null;
  }

  const sameUser = users[0].toLowerCase() === users[1].toLowerCase();
  const key1 = sameUser ? `${users[0]} (1)` : users[0];
  const key2 = sameUser ? `${users[1]} (2)` : users[1];

  const normalizedData = sameUser
    ? data.map((row) => ({
        metric: row.metric,
        [key1]: row[users[0]],
        [key2]: row[users[1]],
      }))
    : data;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      className="w-full h-[420px] flex flex-col rounded-2xl"
    >
      <h3 className="text-xl font-bold mb-4 text-center text-gray-100">
        Profile Strength Comparison
      </h3>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={normalizedData}>
            <PolarGrid stroke="#4b5563" />
            <PolarAngleAxis
              dataKey="metric"
              tick={{ fill: "#9ca3af", fontSize: 12 }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={{ fill: "#9ca3af", fontSize: 10 }}
            />

            <Radar
              name={key1}
              dataKey={key1}
              stroke="#6366f1"
              fill="#6366f1"
              fillOpacity={0.3}
            />
            <Radar
              name={key2}
              dataKey={key2}
              stroke="#22c55e"
              fill="#22c55e"
              fillOpacity={0.3}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#111827",
                border: "1px solid #374151",
                borderRadius: "8px",
                color: "#f3f4f6",
              }}
            />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
