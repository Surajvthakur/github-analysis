import TrendingTable from "@/app/components/global/TrendingTable";
import { LiquidGlassCard } from "@/components/liquid-weather-glass";
import { getTrendingRepos } from "@/lib/global";

export const dynamic = "force-dynamic";

export default async function TrendingPage() {
  const repos = await getTrendingRepos();

  return (
    <section className="space-y-10">
      {/* Header */}
      <header className="text-center mt-6">
        <h1 className="text-4xl font-bold mb-4">Trending Repositories</h1>
        <p className="max-w-2xl mx-auto text-gray-300">
          Discover the most popular and actively maintained repositories across
          GitHub.
        </p>
      </header>

      {/* Table */}
      <LiquidGlassCard draggable={false}>
        <TrendingTable repos={repos} />
      </LiquidGlassCard>
    </section>
  );
}
