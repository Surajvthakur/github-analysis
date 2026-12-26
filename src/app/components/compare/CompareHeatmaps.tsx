import { getCommitActivity } from "@/lib/github";
import { formatNumber } from "@/lib/format";
import ContributionHeatmap from "@/app/components/ContributionHeatmap";
import { LiquidGlassCard } from "@/components/liquid-weather-glass";

export default async function CompareHeatmaps({
  user1,
  user2,
}: {
  user1: string;
  user2: string;
}) {
  const [activity1, activity2] = await Promise.all([
    getCommitActivity(user1),
    getCommitActivity(user2),
  ]);

  const total1 = Object.values(activity1).reduce((sum, val) => sum + val, 0);
  const total2 = Object.values(activity2).reduce((sum, val) => sum + val, 0);

  return (
    <div className="mt-10">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-100">
          Contribution Heatmap Comparison
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          Heatmap shows the last 90 days; totals reflect sampled recent commits
          from top 10 repositories (max 300).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LiquidGlassCard className="p-6" draggable={false}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-100">{user1}</h3>
            <span className="text-sm text-green-400 font-medium">
              {formatNumber(total1)} sampled commits
            </span>
          </div>
          <ContributionHeatmap data={activity1} />
        </LiquidGlassCard>

        <LiquidGlassCard className="p-6" draggable={false}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-100">{user2}</h3>
            <span className="text-sm text-green-400 font-medium">
              {formatNumber(total2)} sampled commits
            </span>
          </div>
          <ContributionHeatmap data={activity2} />
        </LiquidGlassCard>
      </div>
    </div>
  );
}
