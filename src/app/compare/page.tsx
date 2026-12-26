import { getGitHubUser, getGitHubRepos } from "@/lib/github";
import CompareCard from "@/app/components/CompareCard";
import CompareStats from "@/app/components/CompareStats";
import CompareLanguageStats from "@/app/components/CompareLanguageStats";
import ComparisonChart from "@/app/components/ComparisonChart";
import { LiquidGlassCard } from "@/components/liquid-weather-glass";
import CompareUsers from "@/app/components/CompareUsers";
import RadarStats from "@/app/components/compare/RadarStats";
import CompareHeatmaps from "@/app/components/compare/CompareHeatmaps";

export const dynamic = "force-dynamic";

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ user1?: string; user2?: string }>;
}) {
  const { user1, user2 } = await searchParams;

  if (!user1 || !user2) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <h1 className="text-4xl font-bold mb-10 text-center">
          GitHub Profile Comparison
        </h1>
        <CompareUsers />
      </div>
    );
  }

  const [u1, u2, repos1, repos2] = await Promise.all([
    getGitHubUser(user1),
    getGitHubUser(user2),
    getGitHubRepos(user1).catch(() => []),
    getGitHubRepos(user2).catch(() => []),
  ]);

  const totalStars1 = repos1.reduce(
    (sum, repo) => sum + (repo.stargazers_count || 0),
    0
  );
  const totalStars2 = repos2.reduce(
    (sum, repo) => sum + (repo.stargazers_count || 0),
    0
  );
  const totalForks1 = repos1.reduce(
    (sum, repo) => sum + (repo.forks_count || 0),
    0
  );
  const totalForks2 = repos2.reduce(
    (sum, repo) => sum + (repo.forks_count || 0),
    0
  );

  return (
    <div className="space-y-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-2">GitHub Profile Comparison</h1>
        <p className="text-xs text-gray-400">
          Repository totals reflect up to 100 most recently updated public
          repositories per user.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <CompareCard user={u1} />
        <CompareCard user={u2} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <LiquidGlassCard className="p-6" draggable={false}>
          <ComparisonChart
            user1={u1.login}
            user2={u2.login}
            data1={totalStars1}
            data2={totalStars2}
            label="Total Stars"
          />
        </LiquidGlassCard>
        <LiquidGlassCard className="p-6" draggable={false}>
          <ComparisonChart
            user1={u1.login}
            user2={u2.login}
            data1={totalForks1}
            data2={totalForks2}
            label="Total Forks"
          />
        </LiquidGlassCard>
      </div>

      <LiquidGlassCard className="p-6" draggable={false}>
        <CompareStats user1={u1} user2={u2} />
      </LiquidGlassCard>

      <CompareLanguageStats user1={u1.login} user2={u2.login} />

      <LiquidGlassCard className="p-6" draggable={false}>
        <RadarStats user1={u1.login} user2={u2.login} u1={u1} u2={u2} />
      </LiquidGlassCard>

      <CompareHeatmaps user1={u1.login} user2={u2.login} />
    </div>
  );
}
