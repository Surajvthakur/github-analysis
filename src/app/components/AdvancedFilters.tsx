"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface AdvancedFiltersProps {
  onFilterChange: (filters: FilterState) => void;
  availableLanguages?: string[];
}

export interface FilterState {
  languages: string[];
  minStars: number | null;
  maxStars: number | null;
  minForks: number | null;
  maxForks: number | null;
  dateRange: {
    start: string;
    end: string;
  };
  sortBy: "stars" | "forks" | "updated" | "name";
  sortOrder: "asc" | "desc";
}

export const DEFAULT_FILTERS: FilterState = {
  languages: [],
  minStars: null,
  maxStars: null,
  minForks: null,
  maxForks: null,
  dateRange: {
    start: "",
    end: "",
  },
  sortBy: "stars",
  sortOrder: "desc",
};

function parseNullableNumber(value: string): number | null {
  if (value.trim() === "") return null;
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) return null;
  return Math.max(0, parsed);
}

export default function AdvancedFilters({
  onFilterChange,
  availableLanguages = [],
}: AdvancedFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    onFilterChange(updated);
  };

  const toggleLanguage = (lang: string) => {
    const exists = filters.languages.includes(lang);
    handleFilterChange({
      languages: exists
        ? filters.languages.filter((l) => l !== lang)
        : [...filters.languages, lang],
    });
  };

  return (
    <div className="mb-6">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-100 rounded-lg transition"
      >
        <span>🔍</span>
        <span>Advanced Filters</span>
        <span>{isOpen ? "▲" : "▼"}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 p-6 rounded-lg bg-gray-800/90 border border-gray-700 overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Stars Range */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Stars Range
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={0}
                    placeholder="Min"
                    value={filters.minStars ?? ""}
                    onChange={(e) =>
                      handleFilterChange({
                        minStars: parseNullableNumber(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded text-gray-100 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Max (no limit)"
                    value={filters.maxStars ?? ""}
                    onChange={(e) =>
                      handleFilterChange({
                        maxStars: parseNullableNumber(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded text-gray-100 text-sm"
                  />
                </div>
              </div>

              {/* Forks Range */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Forks Range
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={0}
                    placeholder="Min"
                    value={filters.minForks ?? ""}
                    onChange={(e) =>
                      handleFilterChange({
                        minForks: parseNullableNumber(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded text-gray-100 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Max (no limit)"
                    value={filters.maxForks ?? ""}
                    onChange={(e) =>
                      handleFilterChange({
                        maxForks: parseNullableNumber(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded text-gray-100 text-sm"
                  />
                </div>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Sort By
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) =>
                    handleFilterChange({
                      sortBy: e.target.value as FilterState["sortBy"],
                    })
                  }
                  className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded text-gray-100 text-sm"
                >
                  <option value="stars">Stars</option>
                  <option value="forks">Forks</option>
                  <option value="updated">Updated</option>
                  <option value="name">Name</option>
                </select>
              </div>

              {/* Sort Order */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Order
                </label>
                <select
                  value={filters.sortOrder}
                  onChange={(e) =>
                    handleFilterChange({
                      sortOrder: e.target.value as FilterState["sortOrder"],
                    })
                  }
                  className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded text-gray-100 text-sm"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>

              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Created After
                </label>
                <input
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) =>
                    handleFilterChange({
                      dateRange: { ...filters.dateRange, start: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded text-gray-100 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Created Before
                </label>
                <input
                  type="date"
                  value={filters.dateRange.end}
                  onChange={(e) =>
                    handleFilterChange({
                      dateRange: { ...filters.dateRange, end: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded text-gray-100 text-sm"
                />
              </div>
            </div>

            {availableLanguages.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-300 mb-2">
                  Languages
                </p>
                <div className="flex flex-wrap gap-2">
                  {availableLanguages.map((lang) => {
                    const active = filters.languages.includes(lang);
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => toggleLanguage(lang)}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                          active
                            ? "bg-blue-600 border-blue-500 text-white"
                            : "bg-gray-900/50 border-gray-600 text-gray-300 hover:bg-gray-700"
                        }`}
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setFilters(DEFAULT_FILTERS);
                  onFilterChange(DEFAULT_FILTERS);
                }}
                className="px-4 py-2 text-gray-400 hover:text-gray-200 transition"
              >
                Reset Filters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
