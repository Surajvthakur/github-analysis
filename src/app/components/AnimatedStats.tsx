"use client";

import { motion } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { LiquidGlassCard } from "@/components/liquid-weather-glass";
import { formatNumber } from "@/lib/format";

interface StatCard {
  label: string;
  value: number;
  icon: string;
  color: string;
  change?: number;
}

interface AnimatedStatsProps {
  stats: StatCard[];
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "").trim();
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(59, 130, 246, ${alpha})`;
}

function StatCardComponent({
  stat,
  countedValue,
  index,
}: {
  stat: StatCard;
  countedValue: number;
  index: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setRotation({
      x: -(y / rect.height) * 3,
      y: (x / rect.width) * 3,
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotation({ x: 0, y: 0 });
  };

  return (
    <LiquidGlassCard
      className="relative overflow-hidden min-h-[180px]"
      draggable={false}
      borderRadius="24px"
    >
      <motion.div
        ref={cardRef}
        initial={{ opacity: 0, y: 20 }}
        animate={{
          opacity: 1,
          y: isHovered ? -5 : 0,
          rotateX: rotation.x,
          rotateY: rotation.y,
        }}
        transition={{
          opacity: { duration: 0.5, delay: index * 0.1 },
          y: { type: "spring", stiffness: 300, damping: 20 },
          rotateX: { type: "spring", stiffness: 300, damping: 20 },
          rotateY: { type: "spring", stiffness: 300, damping: 20 },
        }}
        className="relative"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
      >
        <motion.div
          className="absolute inset-0 z-30 pointer-events-none"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 40%, rgba(255,255,255,0) 80%, rgba(255,255,255,0.05) 100%)",
            backdropFilter: "blur(2px)",
          }}
          animate={{ opacity: isHovered ? 0.7 : 0.5 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />

        <div
          className="absolute inset-0 z-0"
          style={{
            background: "linear-gradient(180deg, #000000 0%, #000000 70%)",
          }}
        />

        <motion.div
          className="absolute bottom-0 left-0 right-0 h-2/3 z-20 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at bottom center, ${hexToRgba(stat.color, 0.4)} -20%, rgba(79, 70, 229, 0) 60%)`,
            filter: "blur(30px)",
          }}
          animate={{ opacity: isHovered ? 0.8 : 0.6 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />

        <motion.div
          className="absolute bottom-0 left-0 right-0 h-[2px] z-25 pointer-events-none"
          style={{
            background: `linear-gradient(90deg, rgba(255, 255, 255, 0.05) 0%, ${hexToRgba(stat.color, 0.7)} 50%, rgba(255, 255, 255, 0.05) 100%)`,
          }}
          animate={{
            boxShadow: isHovered
              ? `0 0 20px 4px ${hexToRgba(stat.color, 0.6)}`
              : `0 0 15px 3px ${hexToRgba(stat.color, 0.4)}`,
            opacity: isHovered ? 1 : 0.8,
          }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />

        <div className="relative flex flex-col h-full p-6 z-40">
          <motion.div
            className="w-12 h-12 rounded-full flex items-center justify-center mb-4"
            style={{
              background: "linear-gradient(225deg, #171c2c 0%, #121624 100%)",
            }}
            animate={{
              boxShadow: isHovered
                ? "0 8px 16px -2px rgba(0, 0, 0, 0.3), inset 2px 2px 5px rgba(255, 255, 255, 0.15)"
                : "0 6px 12px -2px rgba(0, 0, 0, 0.25), inset 1px 1px 3px rgba(255, 255, 255, 0.12)",
              y: isHovered ? -2 : 0,
            }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <div className="flex items-center justify-center w-full h-full text-2xl">
              {stat.icon}
            </div>
          </motion.div>

          <div className="flex-1 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-400 mb-2">
                {stat.label}
              </h3>
              {stat.change !== undefined && (
                <span
                  className={`text-xs font-semibold ${
                    stat.change >= 0 ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {stat.change >= 0 ? "↑" : "↓"} {Math.abs(stat.change)}%
                </span>
              )}
            </div>
            <p className="text-3xl font-bold" style={{ color: stat.color }}>
              {formatNumber(countedValue)}
            </p>
          </div>
        </div>
      </motion.div>
    </LiquidGlassCard>
  );
}

export default function AnimatedStats({ stats }: AnimatedStatsProps) {
  const [countedValues, setCountedValues] = useState<number[]>(() =>
    stats.map(() => 0)
  );

  useEffect(() => {
    const rafIds: number[] = [];
    const duration = 1200;
    const startTime = performance.now();
    const targets = stats.map((s) => s.value || 0);

    function tick(now: number) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setCountedValues(targets.map((end) => Math.floor(end * eased)));

      if (progress < 1) {
        rafIds.push(requestAnimationFrame(tick));
      }
    }

    rafIds.push(requestAnimationFrame(tick));

    return () => {
      rafIds.forEach((id) => cancelAnimationFrame(id));
    };
  }, [stats]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((stat, index) => (
        <StatCardComponent
          key={`${stat.label}-${index}`}
          stat={stat}
          countedValue={countedValues[index] ?? 0}
          index={index}
        />
      ))}
    </div>
  );
}
