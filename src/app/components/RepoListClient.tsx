"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import AdvancedFilters, {
  DEFAULT_FILTERS,
  type FilterState,
} from "./AdvancedFilters";
import { LiquidGlassCard } from "@/components/liquid-weather-glass";
import { formatDateUTC, formatNumber } from "@/lib/format";

interface Repo {
  id: number;
  name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  html_url: string;
  updated_at?: string;
  created_at?: string;
}

interface RepoListClientProps {
  repos: Repo[];
  username: string;
}

export default function RepoListClient({
  repos,
  username,
}: RepoListClientProps) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [searchQuery, setSearchQuery] = useState("");

  const availableLanguages = useMemo(() => {
    const languages = new Set(
      repos.map((repo) => repo.language).filter((lang): lang is string => Boolean(lang))
    );
    return Array.from(languages).sort();
  }, [repos]);

  const filteredRepos = useMemo(() => {
    let filtered = [...repos];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (repo) =>
          repo.name.toLowerCase().includes(q) ||
          repo.description?.toLowerCase().includes(q)
      );
    }

    if (filters.minStars !== null) {
      filtered = filtered.filter(
        (repo) => (repo.stargazers_count || 0) >= filters.minStars!
      );
    }
    if (filters.maxStars !== null) {
      filtered = filtered.filter(
        (repo) => (repo.stargazers_count || 0) <= filters.maxStars!
      );
    }

    if (filters.minForks !== null) {
      filtered = filtered.filter(
        (repo) => (repo.forks_count || 0) >= filters.minForks!
      );
    }
    if (filters.maxForks !== null) {
      filtered = filtered.filter(
        (repo) => (repo.forks_count || 0) <= filters.maxForks!
      );
    }

    if (filters.languages.length > 0) {
      filtered = filtered.filter((repo) =>
        filters.languages.includes(repo.language || "")
      );
    }

    if (filters.dateRange.start) {
      const startTime = new Date(`${filters.dateRange.start}T00:00:00.000Z`).getTime();
      filtered = filtered.filter(
        (repo) =>
          repo.created_at && new Date(repo.created_at).getTime() >= startTime
      );
    }
    if (filters.dateRange.end) {
      // Include the entire selected end day
      const endTime = new Date(`${filters.dateRange.end}T23:59:59.999Z`).getTime();
      filtered = filtered.filter(
        (repo) =>
          repo.created_at && new Date(repo.created_at).getTime() <= endTime
      );
    }

    filtered.sort((a, b) => {
      let comparison = 0;
      switch (filters.sortBy) {
        case "stars":
          comparison = (a.stargazers_count || 0) - (b.stargazers_count || 0);
          break;
        case "forks":
          comparison = (a.forks_count || 0) - (b.forks_count || 0);
          break;
        case "updated":
          comparison =
            (a.updated_at ? new Date(a.updated_at).getTime() : 0) -
            (b.updated_at ? new Date(b.updated_at).getTime() : 0);
          break;
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
      }
      return filters.sortOrder === "asc" ? comparison : -comparison;
    });

    return filtered;
  }, [repos, filters, searchQuery]);

  const encodedUsername = encodeURIComponent(username);

  return (
    <div>
      <div className="mb-4">
        <input
          type="text"
          aria-label="Search repositories"
          placeholder="Search repositories..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 bg-gray-900/50 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <AdvancedFilters
        onFilterChange={setFilters}
        availableLanguages={availableLanguages}
      />

      <div className="mb-4 text-sm text-gray-400">
        Showing {filteredRepos.length} of {repos.length} repositories
      </div>

      <div className="space-y-4">
        {filteredRepos.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            No repositories found matching your filters
          </div>
        ) : (
          filteredRepos.map((repo) => (
            <LiquidGlassCard
              key={repo.id}
              className="p-4"
              draggable={false}
              borderRadius="8px"
            >
              <div className="flex items-center gap-2 flex-wrap">
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-semibold text-blue-400 hover:text-blue-300"
                >
                  {repo.name}
                </a>
                <Link
                  href={`/user/${encodedUsername}/repo/${encodeURIComponent(repo.name)}`}
                  className="text-xs text-gray-400 hover:text-gray-200 px-2 py-1 rounded bg-gray-700/50 hover:bg-gray-700 transition"
                >
                  Analytics →
                </Link>
              </div>

              {repo.description && (
                <p className="text-gray-300 mt-1">{repo.description}</p>
              )}

              <div className="flex gap-4 text-sm mt-2 text-gray-400 flex-wrap">
                {repo.language && <span>{repo.language}</span>}
                <span>⭐ {formatNumber(repo.stargazers_count)}</span>
                <span>🍴 {formatNumber(repo.forks_count)}</span>
                {repo.updated_at && (
                  <span className="text-xs">
                    Updated{" "}
                    {formatDateUTC(repo.updated_at, {
                      year: "numeric",
                      month: "numeric",
                      day: "numeric",
                    })}
                  </span>
                )}
              </div>
            </LiquidGlassCard>
          ))
        )}
      </div>
    </div>
  );
}
