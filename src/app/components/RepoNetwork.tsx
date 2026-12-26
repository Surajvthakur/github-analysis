"use client";

import { motion } from "framer-motion";
import { useId, useState } from "react";
import { formatNumber } from "@/lib/format";

interface Repo {
  name: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
}

interface RepoNetworkProps {
  repos: Repo[];
}

export default function RepoNetwork({ repos }: RepoNetworkProps) {
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [hoveredRepo, setHoveredRepo] = useState<string | null>(null);
  const rawId = useId();
  const idPrefix = rawId.replace(/:/g, "");

  const safeRepos = Array.isArray(repos) ? repos : [];

  const reposByLanguage: Record<string, Repo[]> = {};
  safeRepos.forEach((repo) => {
    const lang = repo.language || "Unknown";
    if (!reposByLanguage[lang]) {
      reposByLanguage[lang] = [];
    }
    reposByLanguage[lang].push(repo);
  });

  const languages = Object.keys(reposByLanguage).sort(
    (a, b) => reposByLanguage[b].length - reposByLanguage[a].length
  );

  // Fall back safely if selectedLanguage no longer exists after prop update
  const activeLanguage =
    selectedLanguage && reposByLanguage[selectedLanguage]
      ? selectedLanguage
      : null;

  const filteredRepos = activeLanguage
    ? reposByLanguage[activeLanguage]
    : [...safeRepos].sort(
        (a, b) =>
          (b.stargazers_count || 0) +
          (b.forks_count || 0) -
          ((a.stargazers_count || 0) + (a.forks_count || 0))
      );

  const displayRepos = filteredRepos.slice(0, 15);

  const width = 600;
  const height = 420;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) * 0.34;

  const getNodeSize = (repo: Repo) => {
    const total = (repo.stargazers_count || 0) + (repo.forks_count || 0);
    if (total > 100) return 22;
    if (total > 50) return 18;
    if (total > 20) return 15;
    return 12;
  };

  const getNodeColor = (lang: string) => {
    const colors: Record<string, string> = {
      JavaScript: "#facc15",
      TypeScript: "#3b82f6",
      Python: "#22c55e",
      Java: "#f97316",
      "C++": "#06b6d4",
      Go: "#0ea5e9",
      Rust: "#ef4444",
      Ruby: "#dc2626",
      PHP: "#8b5cf6",
      Swift: "#f59e0b",
      Kotlin: "#a855f7",
      Unknown: "#6b7280",
    };
    return colors[lang] || "#8b5cf6";
  };

  const getNodePosition = (index: number, total: number) => {
    const safeTotal = Math.max(total, 1);
    const angle = (index / safeTotal) * 2 * Math.PI - Math.PI / 2;
    return {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  };

  const hoveredIndex = hoveredRepo
    ? displayRepos.findIndex((r) => r.name === hoveredRepo)
    : -1;
  const hoveredItem = hoveredIndex >= 0 ? displayRepos[hoveredIndex] : null;
  const hoveredPos =
    hoveredIndex >= 0 ? getNodePosition(hoveredIndex, displayRepos.length) : null;
  const hoveredSize = hoveredItem ? getNodeSize(hoveredItem) : 0;

  const tooltipW = 164;
  const tooltipH = 46;
  const tooltipX = hoveredPos
    ? Math.min(Math.max(hoveredPos.x - tooltipW / 2, 8), width - tooltipW - 8)
    : 0;
  const tooltipY = hoveredPos
    ? hoveredPos.y - hoveredSize - tooltipH - 8 >= 8
      ? hoveredPos.y - hoveredSize - tooltipH - 8
      : Math.min(hoveredPos.y + hoveredSize + 8, height - tooltipH - 8)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h3 className="text-xl font-bold text-gray-100">Repository Network</h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedLanguage(null)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition ${
              activeLanguage === null
                ? "bg-blue-500 text-white"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            All
          </button>
          {languages.slice(0, 6).map((lang) => (
            <button
              type="button"
              key={lang}
              onClick={() => setSelectedLanguage(lang)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                activeLanguage === lang
                  ? "bg-blue-500 text-white"
                  : "bg-gray-700 text-gray-300 hover:bg-gray-600"
              }`}
            >
              {lang} ({reposByLanguage[lang].length})
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto"
          style={{ minHeight: "380px" }}
        >
          <defs>
            <radialGradient id={`centerGradient-${idPrefix}`}>
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </radialGradient>
            <filter id={`glow-${idPrefix}`}>
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <circle
            cx={centerX}
            cy={centerY}
            r={radius * 0.3}
            fill="none"
            stroke="#374151"
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity="0.3"
          />
          <circle
            cx={centerX}
            cy={centerY}
            r={radius * 0.6}
            fill="none"
            stroke="#374151"
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity="0.3"
          />
          <circle
            cx={centerX}
            cy={centerY}
            r={radius}
            fill="none"
            stroke="#374151"
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity="0.3"
          />

          {displayRepos.map((repo, i) => {
            const pos = getNodePosition(i, displayRepos.length);
            const isHovered = hoveredRepo === repo.name;
            return (
              <motion.line
                key={`line-center-${repo.name}`}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: isHovered ? 0.8 : 0.2 }}
                transition={{ delay: i * 0.03, duration: 0.5 }}
                x1={centerX}
                y1={centerY}
                x2={pos.x}
                y2={pos.y}
                stroke={
                  isHovered ? getNodeColor(repo.language || "Unknown") : "#4b5563"
                }
                strokeWidth={isHovered ? 2 : 1}
              />
            );
          })}

          {displayRepos.length > 1 &&
            displayRepos.map((repo, i) => {
              const pos = getNodePosition(i, displayRepos.length);
              const nextPos = getNodePosition(
                (i + 1) % displayRepos.length,
                displayRepos.length
              );
              return (
                <motion.line
                  key={`line-${repo.name}`}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.15 }}
                  transition={{ delay: i * 0.03 + 0.3, duration: 0.5 }}
                  x1={pos.x}
                  y1={pos.y}
                  x2={nextPos.x}
                  y2={nextPos.y}
                  stroke="#6b7280"
                  strokeWidth="1"
                />
              );
            })}

          {/* Center node */}
          <g>
            <circle
              cx={centerX}
              cy={centerY}
              r="38"
              fill={`url(#centerGradient-${idPrefix})`}
              stroke="#1f2937"
              strokeWidth="3"
              filter={`url(#glow-${idPrefix})`}
            />
            <text
              x={centerX}
              y={centerY - 4}
              textAnchor="middle"
              fill="white"
              fontSize="20"
              fontWeight="bold"
            >
              {displayRepos.length}
            </text>
            <text
              x={centerX}
              y={centerY + 12}
              textAnchor="middle"
              fill="#e0e7ff"
              fontSize="10"
            >
              repos
            </text>
          </g>

          {/* Repository nodes */}
          {displayRepos.map((repo, i) => {
            const pos = getNodePosition(i, displayRepos.length);
            const size = getNodeSize(repo);
            const color = getNodeColor(repo.language || "Unknown");
            const isHovered = hoveredRepo === repo.name;

            return (
              <motion.circle
                key={repo.name}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  delay: i * 0.04,
                  type: "spring",
                  stiffness: 200,
                }}
                cx={pos.x}
                cy={pos.y}
                r={isHovered ? size * 1.25 : size}
                fill={color}
                stroke="#1f2937"
                strokeWidth="2"
                style={{
                  cursor: "pointer",
                  transformBox: "fill-box",
                  transformOrigin: "center",
                }}
                filter={isHovered ? `url(#glow-${idPrefix})` : undefined}
                onMouseEnter={() => setHoveredRepo(repo.name)}
                onMouseLeave={() => setHoveredRepo(null)}
              />
            );
          })}

          {/* Tooltip rendered last so it always floats on top and stays inside viewBox */}
          {hoveredItem && (
            <g pointerEvents="none">
              <rect
                x={tooltipX}
                y={tooltipY}
                width={tooltipW}
                height={tooltipH}
                fill="#111827"
                stroke="#4b5563"
                strokeWidth="1.5"
                rx="6"
              />
              <text
                x={tooltipX + tooltipW / 2}
                y={tooltipY + 18}
                textAnchor="middle"
                fill="#f3f4f6"
                fontSize="11"
                fontWeight="600"
              >
                {hoveredItem.name.length > 20
                  ? `${hoveredItem.name.slice(0, 20)}…`
                  : hoveredItem.name}
              </text>
              <text
                x={tooltipX + tooltipW / 2}
                y={tooltipY + 34}
                textAnchor="middle"
                fill="#9ca3af"
                fontSize="10"
              >
                ⭐ {formatNumber(hoveredItem.stargazers_count)} · 🍴{" "}
                {formatNumber(hoveredItem.forks_count)}
              </text>
            </g>
          )}
        </svg>

        <div className="mt-4 flex flex-wrap gap-3 justify-center">
          {languages.slice(0, 8).map((lang) => (
            <div key={lang} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: getNodeColor(lang) }}
              />
              <span className="text-xs text-gray-400">{lang}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
