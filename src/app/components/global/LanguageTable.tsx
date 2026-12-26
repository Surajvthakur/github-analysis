import { formatNumber } from "@/lib/format";

interface LanguageStat {
  language: string;
  repoCount: number;
  totalStars: number;
}

export default function LanguageTable({
  languages,
}: {
  languages: LanguageStat[];
}) {
  if (!Array.isArray(languages) || languages.length === 0) {
    return (
      <div className="p-8 text-center text-gray-400">
        No language rankings available.
      </div>
    );
  }

  const sorted = [...languages].sort((a, b) => b.repoCount - a.repoCount);

  return (
    <div className="overflow-x-auto border border-gray-700 rounded-xl">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-800/60">
          <tr>
            <th className="text-left px-4 py-3">#</th>
            <th className="text-left px-4 py-3">Language</th>
            <th className="text-right px-4 py-3">Repositories</th>
            <th className="text-right px-4 py-3">Total Stars</th>
          </tr>
        </thead>

        <tbody>
          {sorted.map((lang, index) => (
            <tr
              key={`${lang.language}-${index}`}
              className="border-t border-gray-700 hover:bg-gray-800/40 transition"
            >
              <td className="px-4 py-3 font-medium">{index + 1}</td>
              <td className="px-4 py-3 font-semibold">{lang.language}</td>
              <td className="px-4 py-3 text-right">
                {formatNumber(lang.repoCount)}
              </td>
              <td className="px-4 py-3 text-right">
                ⭐ {formatNumber(lang.totalStars)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
