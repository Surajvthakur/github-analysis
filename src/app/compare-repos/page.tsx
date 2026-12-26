import RepoCompareCard from "@/app/components/global/RepoCompareCard";
import RepoCompareStats from "@/app/components/global/RepoCompareStats";
import { LiquidGlassCard } from "@/components/liquid-weather-glass";
import CompareRepos from "@/app/components/CompareRepos";
import { getRepoStats } from "@/lib/global";

export const dynamic = "force-dynamic";

export default async function CompareReposPage({
  searchParams,
}: {
  searchParams: Promise<{ repo1?: string; repo2?: string }>;
}) {
  const { repo1, repo2 } = await searchParams;

  if (!repo1 || !repo2) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <h1 className="text-4xl font-bold mb-10 text-center">
          Repository Comparison
        </h1>
        <CompareRepos />
      </div>
    );
  }

  const [leftRepo, rightRepo] = await Promise.all([
    getRepoStats(repo1),
    getRepoStats(repo2),
  ]);

  return (
    <section className="space-y-12">
      <header className="text-center mt-6">
        <h1 className="text-4xl font-bold mb-4">Repository Comparison</h1>
        <p>
          Comparing <strong>{leftRepo.name}</strong> vs{" "}
          <strong>{rightRepo.name}</strong>
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <LiquidGlassCard draggable={false}>
          <RepoCompareCard repo={leftRepo} />
        </LiquidGlassCard>
        <LiquidGlassCard draggable={false}>
          <RepoCompareCard repo={rightRepo} />
        </LiquidGlassCard>
      </div>

      <RepoCompareStats left={leftRepo} right={rightRepo} />
    </section>
  );
}
