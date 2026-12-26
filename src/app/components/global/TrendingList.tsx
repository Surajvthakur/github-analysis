import { formatNumber } from "@/lib/format";

interface Repo {
  name: string;
  stars: number;
  forks: number;
  language: string | null;
  url: string;
}

export default function TrendingList({ repos }: { repos: Repo[] }) {
  if (!Array.isArray(repos) || repos.length === 0) {
    return (
      <div className="border border-gray-700 rounded-xl p-6 text-center text-gray-400">
        No trending repositories found.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {repos.map((repo, index) => (
        <div
          key={repo.name}
          className="flex items-center justify-between border border-gray-700 rounded-xl p-4 hover:bg-gray-800/40 transition"
        >
          <div>
            <p className="font-semibold text-gray-100">
              #{index + 1} {repo.name}
            </p>
            <p className="text-sm text-gray-400">
              {repo.language ?? "Unknown"}
            </p>
          </div>

          <div className="flex gap-4 text-sm text-gray-200">
            <span>⭐ {formatNumber(repo.stars)}</span>
            <span>🍴 {formatNumber(repo.forks)}</span>
            <a
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:underline"
            >
              View →
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}
