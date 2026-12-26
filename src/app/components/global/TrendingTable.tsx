import { formatDateUTC, formatNumber } from "@/lib/format";

interface Repo {
  name: string;
  stars: number;
  forks: number;
  language: string | null;
  updated_at: string;
  url: string;
}

export default function TrendingTable({ repos }: { repos: Repo[] }) {
  if (!Array.isArray(repos) || repos.length === 0) {
    return (
      <div className="p-8 text-center text-gray-400">
        No trending repositories found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-gray-700 rounded-xl">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-800/60">
          <tr>
            <th className="text-left px-4 py-3">#</th>
            <th className="text-left px-4 py-3">Repository</th>
            <th className="text-left px-4 py-3">Language</th>
            <th className="text-right px-4 py-3">Stars</th>
            <th className="text-right px-4 py-3">Forks</th>
            <th className="text-right px-4 py-3">Updated</th>
            <th className="text-right px-4 py-3">Link</th>
          </tr>
        </thead>

        <tbody>
          {repos.map((repo, index) => (
            <tr
              key={repo.name}
              className="border-t border-gray-700 hover:bg-gray-800/40 transition"
            >
              <td className="px-4 py-3 font-medium">{index + 1}</td>
              <td className="px-4 py-3">
                <div className="font-semibold">{repo.name}</div>
              </td>
              <td className="px-4 py-3">{repo.language ?? "—"}</td>
              <td className="px-4 py-3 text-right">
                ⭐ {formatNumber(repo.stars)}
              </td>
              <td className="px-4 py-3 text-right">
                🍴 {formatNumber(repo.forks)}
              </td>
              <td className="px-4 py-3 text-right text-gray-400">
                {formatDateUTC(repo.updated_at)}
              </td>
              <td className="px-4 py-3 text-right">
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline"
                >
                  View →
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
