"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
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

interface Language {
  name?: string;
  language?: string;
  repoCount: number;
  totalBytes?: number;
  totalStars?: number;
  percentage?: number;
}

interface LanguageRadarComparisonProps {
  languages: Language[];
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
];

export default function LanguageRadarComparison({
  languages,
}: LanguageRadarComparisonProps) {
  const normalizedLanguages = useMemo(() => {
    if (!Array.isArray(languages)) return [];
    return languages
      .filter((lang) => lang && (lang.name || lang.language))
      .map((lang) => ({
        displayName: lang.name || lang.language || "Unknown",
        repoCount: lang.repoCount || 0,
        totalStars: lang.totalStars || 0,
      }))
      .sort((a, b) => b.repoCount - a.repoCount);
  }, [languages]);

  const topLanguages = useMemo(
    () => normalizedLanguages.slice(0, 10),
    [normalizedLanguages]
  );

  const [manualSelection, setManualSelection] = useState<string[] | null>(null);

  const selectedLanguages = useMemo(() => {
    const validNames = new Set(topLanguages.map((l) => l.displayName));
    if (manualSelection !== null) {
      return manualSelection.filter((name) => validNames.has(name));
    }
    return topLanguages.slice(0, 4).map((l) => l.displayName);
  }, [manualSelection, topLanguages]);

  if (topLanguages.length === 0) {
    return (
      <div className="p-8 text-center text-gray-400">
        No language data available.
      </div>
    );
  }

  const toggleLanguage = (name: string) => {
    if (selectedLanguages.includes(name)) {
      setManualSelection(selectedLanguages.filter((l) => l !== name));
    } else if (selectedLanguages.length < 5) {
      setManualSelection([...selectedLanguages, name]);
    }
  };

  const getLanguageColor = (name: string) => {
    const index = topLanguages.findIndex((l) => l.displayName === name);
    return index >= 0 ? COLORS[index % COLORS.length] : "#6b7280";
  };

  const totalRepos = normalizedLanguages.reduce(
    (sum, l) => sum + l.repoCount,
    0
  );
  const maxRepoCount = Math.max(
    ...normalizedLanguages.map((l) => l.repoCount),
    1
  );
  const maxStars = Math.max(
    ...normalizedLanguages.map((l) => l.totalStars),
    1
  );
  const maxAvgStars = Math.max(
    ...normalizedLanguages
      .filter((l) => l.repoCount > 0)
      .map((l) => l.totalStars / l.repoCount),
    1
  );

  const maxShare =
    totalRepos > 0 ? Math.max(...normalizedLanguages.map((l) => (l.repoCount / totalRepos) * 100), 1) : 1;

  const radarData = [
    {
      metric: "Repository Count",
      ...Object.fromEntries(
        selectedLanguages.map((name) => {
          const lang = normalizedLanguages.find((l) => l.displayName === name);
          return [name, lang ? Math.round((lang.repoCount / maxRepoCount) * 100) : 0];
        })
      ),
    },
    {
      metric: "Total Stars",
      ...Object.fromEntries(
        selectedLanguages.map((name) => {
          const lang = normalizedLanguages.find((l) => l.displayName === name);
          return [name, lang ? Math.round((lang.totalStars / maxStars) * 100) : 0];
        })
      ),
    },
    {
      metric: "Ecosystem Share",
      ...Object.fromEntries(
        selectedLanguages.map((name) => {
          const lang = normalizedLanguages.find((l) => l.displayName === name);
          const share = lang && totalRepos > 0 ? (lang.repoCount / totalRepos) * 100 : 0;
          return [name, Math.round((share / maxShare) * 100)];
        })
      ),
    },
    {
      metric: "Avg Stars/Repo",
      ...Object.fromEntries(
        selectedLanguages.map((name) => {
          const lang = normalizedLanguages.find((l) => l.displayName === name);
          const avgStars =
            lang && lang.repoCount > 0 ? lang.totalStars / lang.repoCount : 0;
          return [name, Math.round((avgStars / maxAvgStars) * 100)];
        })
      ),
    },
    {
      metric: "Ranking Index",
      ...Object.fromEntries(
        selectedLanguages.map((name) => {
          const index = normalizedLanguages.findIndex(
            (l) => l.displayName === name
          );
          return [
            name,
            index >= 0
              ? Math.round(
                  ((normalizedLanguages.length - index) /
                    normalizedLanguages.length) *
                    100
                )
              : 0,
          ];
        })
      ),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="p-6"
    >
      {/* Language selector */}
      <div className="mb-6">
        <p className="text-sm text-gray-400 mb-4 text-center font-bold">
          Select up to 5 languages to compare (currently{" "}
          {selectedLanguages.length}/5):
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {topLanguages.map((lang, idx) => {
            const isSelected = selectedLanguages.includes(lang.displayName);
            const color = getLanguageColor(lang.displayName);
            return (
              <button
                key={`lang-${lang.displayName}-${idx}`}
                onClick={() => toggleLanguage(lang.displayName)}
                disabled={!isSelected && selectedLanguages.length >= 5}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isSelected
                    ? "text-white shadow-lg"
                    : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                style={
                  isSelected
                    ? {
                        background: `linear-gradient(135deg, ${color}, ${color}cc)`,
                      }
                    : undefined
                }
              >
                {lang.displayName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Radar Chart */}
      {selectedLanguages.length > 0 ? (
        <ResponsiveContainer width="100%" height={460}>
          <RadarChart data={radarData}>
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
            <Tooltip
              contentStyle={{
                backgroundColor: "#111827",
                border: "1px solid #374151",
                borderRadius: "8px",
                color: "#f3f4f6",
              }}
            />
            {selectedLanguages.map((name, idx) => (
              <Radar
                key={`radar-${name}-${idx}`}
                name={name}
                dataKey={name}
                stroke={getLanguageColor(name)}
                fill={getLanguageColor(name)}
                fillOpacity={0.25}
                strokeWidth={2}
              />
            ))}
            <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="circle" />
          </RadarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-[460px] flex items-center justify-center text-gray-500">
          <div className="text-center">
            <p className="text-lg mb-2">No languages selected</p>
            <p className="text-sm">Select at least one language to compare</p>
          </div>
        </div>
      )}

      {/* Metrics explanation */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 text-center">
        <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
          <h4 className="text-sm font-semibold text-blue-400 mb-1">
            Repository Count
          </h4>
          <p className="text-xs text-gray-400">
            Top repositories using this language
          </p>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
          <h4 className="text-sm font-semibold text-purple-400 mb-1">
            Total Stars
          </h4>
          <p className="text-xs text-gray-400">
            Combined stars across repositories
          </p>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
          <h4 className="text-sm font-semibold text-pink-400 mb-1">
            Ecosystem Share
          </h4>
          <p className="text-xs text-gray-400">
            Normalized share of top repositories
          </p>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
          <h4 className="text-sm font-semibold text-orange-400 mb-1">
            Avg Stars/Repo
          </h4>
          <p className="text-xs text-gray-400">Average stars per repository</p>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
          <h4 className="text-sm font-semibold text-green-400 mb-1">
            Ranking Index
          </h4>
          <p className="text-xs text-gray-400">
            Relative position among languages
          </p>
        </div>
      </div>
    </motion.div>
  );
}
