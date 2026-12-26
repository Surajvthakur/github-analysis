"use client";

import { motion } from "framer-motion";
import { useId, useState } from "react";
import { formatNumber } from "@/lib/format";

interface Language {
  name?: string;
  language?: string;
  repoCount: number;
  totalBytes?: number;
  totalStars?: number;
  percentage?: number;
}

interface LanguageBubbleChartProps {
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

export default function LanguageBubbleChart({
  languages,
}: LanguageBubbleChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const rawId = useId();
  const idPrefix = rawId.replace(/:/g, "");

  if (!Array.isArray(languages) || languages.length === 0) {
    return (
      <div className="p-8 text-center text-gray-400">
        No language data available.
      </div>
    );
  }

  const topLanguages = languages
    .filter((lang) => lang && (lang.name || lang.language))
    .map((lang) => ({
      displayName: lang.name || lang.language || "Unknown",
      totalStars: lang.totalStars ?? 0,
      repoCount: lang.repoCount || 0,
      metricValue: lang.totalStars ?? lang.repoCount ?? 0,
      metricLabel: typeof lang.totalStars === "number" ? "stars" : "repos",
    }))
    .sort((a, b) => b.metricValue - a.metricValue)
    .slice(0, 16);

  if (topLanguages.length === 0) {
    return (
      <div className="p-8 text-center text-gray-400">
        No language data available.
      </div>
    );
  }

  const maxValue = Math.max(...topLanguages.map((l) => l.metricValue), 1);

  const getBubbleSize = (value: number) => {
    const minSize = 26;
    const maxSize = 62;
    const normalized = Math.max(0, value) / maxValue;
    return minSize + (maxSize - minSize) * Math.sqrt(normalized);
  };

  // Place bubbles on two concentric rings so they stay cleanly inside viewBox
  const positions = topLanguages.map((_, i) => {
    const total = topLanguages.length;
    const isOuter = total <= 8 || i % 2 === 0;
    const ringItems = total <= 8 ? total : isOuter ? Math.ceil(total / 2) : Math.floor(total / 2);
    const ringIndex = total <= 8 ? i : Math.floor(i / 2);
    const angleOffset = isOuter ? -Math.PI / 2 : -Math.PI / 2 + Math.PI / Math.max(ringItems, 1);
    const angle = angleOffset + (ringIndex / Math.max(ringItems, 1)) * 2 * Math.PI;
    const rx = isOuter ? 290 : 155;
    const ry = isOuter ? 205 : 112;
    return {
      x: 450 + rx * Math.cos(angle),
      y: 310 + ry * Math.sin(angle),
    };
  });

  const hoveredItem = hoveredIndex !== null ? topLanguages[hoveredIndex] : null;
  const hoveredPos = hoveredIndex !== null ? positions[hoveredIndex] : null;
  const hoveredSize = hoveredItem ? getBubbleSize(hoveredItem.metricValue) : 0;

  // Keep tooltip clamped inside the 900x620 viewBox
  const tooltipWidth = 156;
  const tooltipHeight = 56;
  const tooltipX = hoveredPos
    ? Math.min(Math.max(hoveredPos.x - tooltipWidth / 2, 12), 900 - tooltipWidth - 12)
    : 0;
  const tooltipY = hoveredPos
    ? hoveredPos.y - hoveredSize - tooltipHeight - 10 >= 12
      ? hoveredPos.y - hoveredSize - tooltipHeight - 10
      : Math.min(hoveredPos.y + hoveredSize + 10, 620 - tooltipHeight - 12)
    : 0;

  return (
    <div className="p-2">
      <svg
        viewBox="0 0 900 620"
        className="w-full h-auto"
        style={{ minHeight: "460px" }}
      >
        <defs>
          {topLanguages.map((lang, i) => (
            <radialGradient
              key={`gradient-${lang.displayName}-${i}`}
              id={`bubble-grad-${idPrefix}-${i}`}
            >
              <stop
                offset="0%"
                stopColor={COLORS[i % COLORS.length]}
                stopOpacity="0.85"
              />
              <stop
                offset="100%"
                stopColor={COLORS[i % COLORS.length]}
                stopOpacity="0.4"
              />
            </radialGradient>
          ))}
          <filter id={`bubble-glow-${idPrefix}`}>
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Connection lines to center */}
        {topLanguages.map((lang, i) => {
          const isHovered = hoveredIndex === i;
          return (
            <motion.line
              key={`line-${lang.displayName}-${i}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: isHovered ? 0.45 : 0.12 }}
              x1={450}
              y1={310}
              x2={positions[i].x}
              y2={positions[i].y}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          );
        })}

        {/* Center label */}
        <circle
          cx={450}
          cy={310}
          r={42}
          fill="#1f2937"
          stroke="#374151"
          strokeWidth="2"
        />
        <text
          x={450}
          y={305}
          textAnchor="middle"
          fill="white"
          fontSize="12"
          fontWeight="600"
        >
          Languages
        </text>
        <text
          x={450}
          y={321}
          textAnchor="middle"
          fill="#9ca3af"
          fontSize="10"
        >
          Ecosystem
        </text>

        {/* Bubbles */}
        {topLanguages.map((lang, i) => {
          const size = getBubbleSize(lang.metricValue);
          const isHovered = hoveredIndex === i;
          const color = COLORS[i % COLORS.length];

          return (
            <g key={`bubble-${lang.displayName}-${i}`}>
              <motion.circle
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.04, type: "spring" }}
                cx={positions[i].x}
                cy={positions[i].y}
                r={isHovered ? size * 1.1 : size}
                fill={`url(#bubble-grad-${idPrefix}-${i})`}
                stroke={color}
                strokeWidth={isHovered ? 3 : 2}
                style={{
                  cursor: "pointer",
                  transformBox: "fill-box",
                  transformOrigin: "center",
                }}
                filter={isHovered ? `url(#bubble-glow-${idPrefix})` : undefined}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
              <text
                x={positions[i].x}
                y={positions[i].y - 3}
                textAnchor="middle"
                fill="white"
                fontSize={size > 46 ? "12" : "10"}
                fontWeight="600"
                pointerEvents="none"
              >
                {lang.displayName.length > 12
                  ? `${lang.displayName.slice(0, 11)}…`
                  : lang.displayName}
              </text>
              <text
                x={positions[i].x}
                y={positions[i].y + 12}
                textAnchor="middle"
                fill="rgba(255,255,255,0.8)"
                fontSize={size > 46 ? "10" : "9"}
                pointerEvents="none"
              >
                {formatNumber(lang.repoCount)}
              </text>
            </g>
          );
        })}

        {/* Render tooltip last so it always sits above all bubbles */}
        {hoveredItem && hoveredIndex !== null && (
          <g pointerEvents="none">
            <rect
              x={tooltipX}
              y={tooltipY}
              width={tooltipWidth}
              height={tooltipHeight}
              fill="#111827"
              stroke={COLORS[hoveredIndex % COLORS.length]}
              strokeWidth="2"
              rx="8"
            />
            <text
              x={tooltipX + tooltipWidth / 2}
              y={tooltipY + 18}
              textAnchor="middle"
              fill="#f3f4f6"
              fontSize="12"
              fontWeight="600"
            >
              {hoveredItem.displayName}
            </text>
            <text
              x={tooltipX + tooltipWidth / 2}
              y={tooltipY + 34}
              textAnchor="middle"
              fill="#9ca3af"
              fontSize="10"
            >
              {formatNumber(hoveredItem.repoCount)} repos
            </text>
            <text
              x={tooltipX + tooltipWidth / 2}
              y={tooltipY + 48}
              textAnchor="middle"
              fill="#9ca3af"
              fontSize="10"
            >
              {formatNumber(hoveredItem.metricValue)} {hoveredItem.metricLabel}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
