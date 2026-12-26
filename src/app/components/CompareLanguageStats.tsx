import { getGitHubRepos, type GitHubRepo } from "@/lib/github";
import LanguageChart from "./LanguageChart";
import { LiquidGlassCard } from "@/components/liquid-weather-glass";

function aggregateLanguages(repos: GitHubRepo[]) {
  const map: Record<string, number> = {};
  repos.forEach((r) => {
    if (!r.language) return;
    map[r.language] = (map[r.language] || 0) + 1;
  });

  return Object.entries(map).map(([name, value]) => ({
    name,
    value,
  }));
}

export default async function CompareLanguageStats({
  user1,
  user2,
}: {
  user1: string;
  user2: string;
}) {
  const [r1, r2] = await Promise.all([
    getGitHubRepos(user1).catch(() => []),
    getGitHubRepos(user2).catch(() => []),
  ]);

  const data1 = aggregateLanguages(r1);
  const data2 = aggregateLanguages(r2);

  return (
    <div className="mt-14">
      <h2 className="text-2xl font-bold mb-8 text-center text-gray-100">
        Language Usage Comparison
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <LiquidGlassCard className="p-6" draggable={false}>
          <h3 className="text-lg font-semibold mb-4 text-center text-gray-100">
            {user1}
          </h3>
          <LanguageChart data={data1} />
        </LiquidGlassCard>

        <LiquidGlassCard className="p-6" draggable={false}>
          <h3 className="text-lg font-semibold mb-4 text-center text-gray-100">
            {user2}
          </h3>
          <LanguageChart data={data2} />
        </LiquidGlassCard>
      </div>
    </div>
  );
}
