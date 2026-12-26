import { formatNumber } from "@/lib/format";

interface Repo {
  name: string;
  stars: number;
  forks: number;
  openIssues: number;
  watchers: number;
  language: string | null;
  url: string;
  description: string | null;
}

export default function RepoCompareCard({ repo }: { repo: Repo }) {
  return (
    <div className="border border-gray-700 rounded-2xl p-6 bg-gray-900/30">
      <h2 className="text-xl font-bold mb-2 text-gray-100">{repo.name}</h2>

      {repo.description && (
        <p className="text-sm text-gray-400 mb-4">{repo.description}</p>
      )}

      <div className="space-y-2 text-sm text-gray-200">
        <div>⭐ Stars: {formatNumber(repo.stars)}</div>
        <div>🍴 Forks: {formatNumber(repo.forks)}</div>
        <div>🐛 Open Issues: {formatNumber(repo.openIssues)}</div>
        <div>👀 Watchers: {formatNumber(repo.watchers)}</div>
        <div>🧠 Language: {repo.language ?? "Unknown"}</div>
      </div>

      <a
        href={repo.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block mt-4 text-blue-400 hover:underline"
      >
        View on GitHub →
      </a>
    </div>
  );
}
