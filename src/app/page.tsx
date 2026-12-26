"use client";

import Link from "next/link";
import SearchBar from "./components/SearchBar";
import { motion } from "framer-motion";

export default function HomePage() {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-[60vh]">
      {/* Content */}
      <div className="relative w-full flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <h2 className="text-5xl md:text-6xl font-bold mb-4 ">
            GitHub Analytics
          </h2>
          <p className="text-xl text-gray-300 mb-2">
            Discover insights from GitHub profiles
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Visualize repositories, contributions, languages, and activity with interactive charts and beautiful visualizations
          </p>
        </motion.div>

        <div className="w-full max-w-5xl space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full max-w-md mx-auto"
          >
            <SearchBar />
          </motion.div>
        </div>

        {/* Quick Links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-16 w-full max-w-4xl"
        >
          <h3 className="text-xl font-semibold text-center text-gray-200 mb-6">
            Explore
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { href: "/global", icon: "🌍", label: "Global Dashboard" },
              { href: "/trending", icon: "🔥", label: "Trending" },
              { href: "/language", icon: "💻", label: "Languages" },
              { href: "/compare", icon: "👥", label: "Compare Users" },
              { href: "/compare-repos", icon: "📦", label: "Compare Repos" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-700 hover:border-gray-500 hover:bg-gray-800/50 transition-all group"
              >
                <span className="text-2xl group-hover:scale-110 transition-transform">
                  {link.icon}
                </span>
                <span className="text-sm text-gray-300 group-hover:text-gray-100 transition-colors text-center">
                  {link.label}
                </span>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}