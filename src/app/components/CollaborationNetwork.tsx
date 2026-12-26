"use client";

import { useEffect, useMemo, useRef } from "react";
import { motion } from "framer-motion";

interface CollaborationNetworkProps {
  contributors: Array<{
    login: string;
    contributions: number;
    avatar_url?: string;
  }>;
}

export default function CollaborationNetwork({
  contributors: initialContributors,
}: CollaborationNetworkProps) {
  const networkRef = useRef<HTMLDivElement>(null);

  const contributors = useMemo(
    () =>
      (Array.isArray(initialContributors) ? initialContributors : []).map(
        (c) => {
          const encodedLogin = encodeURIComponent(c.login);
          return {
            ...c,
            avatar_url:
              c.avatar_url ||
              `https://avatars.githubusercontent.com/${encodedLogin}`,
          };
        }
      ),
    [initialContributors]
  );

  useEffect(() => {
    if (!networkRef.current || contributors.length === 0) return;

    let cancelled = false;
    let visNetwork: { destroy: () => void } | null = null;
    const container = networkRef.current;

    import("vis-network/standalone")
      .then(({ Network }) => {
        if (cancelled || !container) return;

        // Connect contributors via a central hub node instead of O(N^2) fabricated peer edges
        const nodes = [
          {
            id: "__hub__",
            label: "Shared Repos",
            shape: "dot",
            size: 18,
            color: {
              border: "#60a5fa",
              background: "#1e3a8a",
            },
            font: { color: "#e5e7eb", size: 12 },
          },
          ...contributors.map((contributor) => ({
            id: contributor.login,
            label: contributor.login,
            value: contributor.contributions,
            shape: "circularImage",
            image: contributor.avatar_url,
            size: Math.max(18, Math.min(44, 16 + contributor.contributions / 15)),
            color: {
              border: "#3b82f6",
              background: "#1f2937",
            },
          })),
        ];

        const edges = contributors.map((contributor) => ({
          from: "__hub__",
          to: contributor.login,
          value: contributor.contributions,
          color: { color: "#4b5563", opacity: 0.45 },
        }));

        visNetwork = new Network(
          container,
          { nodes, edges },
          {
            nodes: {
              borderWidth: 2,
              font: {
                color: "#9ca3af",
                size: 12,
              },
            },
            edges: {
              smooth: {
                enabled: true,
                type: "continuous",
                roundness: 0.4,
              },
            },
            physics: {
              stabilization: {
                iterations: 150,
              },
              barnesHut: {
                gravitationalConstant: -2000,
                centralGravity: 0.2,
                springLength: 160,
                springConstant: 0.04,
              },
            },
            interaction: {
              hover: true,
              tooltipDelay: 100,
            },
          }
        );
      })
      .catch((error) => {
        console.error("Error loading vis-network:", error);
      });

    return () => {
      cancelled = true;
      if (visNetwork) {
        visNetwork.destroy();
        visNetwork = null;
      }
    };
  }, [contributors]);

  if (contributors.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        No collaboration data available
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
        Collaborators Network
      </h3>
      <p className="text-sm text-gray-400 mb-4">
        Contributors across the user&apos;s top public repositories
      </p>
      <div
        ref={networkRef}
        className="w-full h-[520px] rounded-lg bg-transparent"
      />
      <div className="mt-4 text-xs text-gray-500">
        {contributors.length} contributors • Drag nodes to explore
      </div>
    </motion.div>
  );
}
