import LanguageOverview from "@/app/components/global/LanguageOverview";
import LanguageTable from "@/app/components/global/LanguageTable";
import LanguageBubbleChart from "@/app/components/global/LanguageBubbleChart";
import LanguageTreemap from "@/app/components/global/LanguageTreemap";
import LanguageTrendChart from "@/app/components/global/LanguageTrendChart";
import LanguageRadarComparison from "@/app/components/global/LanguageRadarComparison";
import { LiquidGlassCard } from "@/components/liquid-weather-glass";
import { getLanguageStats } from "@/lib/global";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function LanguagesPage() {
  const languages = await getLanguageStats();
  const totalRepos = languages.reduce((sum, lang) => sum + lang.repoCount, 0);
  const totalStars = languages.reduce(
    (sum, lang) => sum + (lang.totalStars || 0),
    0
  );

  return (
    <section className="space-y-14">
      {/* Header */}
      <header className="text-center mt-6">
        <h1 className="text-4xl font-bold mb-4">
          Programming Language Analytics
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Analyze programming language popularity and star distribution across
          top GitHub repositories.
        </p>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-linear-to-br from-blue-500/10 to-blue-600/10 border border-blue-500/20 rounded-xl p-6">
          <div className="text-3xl font-bold text-blue-400">
            {formatNumber(languages.length)}
          </div>
          <div className="text-sm text-gray-400 mt-1">Total Languages</div>
        </div>
        <div className="bg-linear-to-br from-purple-500/10 to-purple-600/10 border border-purple-500/20 rounded-xl p-6">
          <div className="text-3xl font-bold text-purple-400">
            {formatNumber(totalRepos)}
          </div>
          <div className="text-sm text-gray-400 mt-1">Total Repositories</div>
        </div>
        <div className="bg-linear-to-br from-green-500/10 to-green-600/10 border border-green-500/20 rounded-xl p-6">
          <div className="text-3xl font-bold text-green-400">
            {formatNumber(totalStars)}
          </div>
          <div className="text-sm text-gray-400 mt-1">Total Stars</div>
        </div>
        <div className="bg-linear-to-br from-orange-500/10 to-orange-600/10 border border-orange-500/20 rounded-xl p-6">
          <div className="text-3xl font-bold text-orange-400">
            {languages[0]?.language || "N/A"}
          </div>
          <div className="text-sm text-gray-400 mt-1">Most Popular</div>
        </div>
      </div>

      {/* Bubble Chart - Language Ecosystem */}
      <section>
        <h2 className="text-2xl font-bold mb-4">Language Ecosystem Map</h2>
        <p className="text-gray-400 text-sm mb-4">
          Bubble size represents total stars across top repositories
        </p>
        <LiquidGlassCard draggable={false}>
          <LanguageBubbleChart languages={languages} />
        </LiquidGlassCard>
      </section>

      {/* Treemap - Star Distribution */}
      <section>
        <h2 className="text-2xl font-bold mb-4">Star Distribution Treemap</h2>
        <p className="text-gray-400 text-sm mb-4">
          Visual representation of star share by programming language
        </p>
        <LiquidGlassCard draggable={false}>
          <LanguageTreemap languages={languages} />
        </LiquidGlassCard>
      </section>

      {/* Overview Chart */}
      <section>
        <LanguageOverview languages={languages} />
      </section>

      {/* Scatter Analysis */}
      <section>
        <h2 className="text-2xl font-bold mb-4">
          Repositories vs Total Stars
        </h2>
        <p className="text-gray-400 text-sm mb-4">
          Comparing repository count against total stars across languages
        </p>
        <LiquidGlassCard draggable={false}>
          <LanguageTrendChart languages={languages} />
        </LiquidGlassCard>
      </section>

      {/* Radar Comparison */}
      <section>
        <h2 className="text-2xl font-bold mb-4">Top Languages Comparison</h2>
        <p className="text-gray-400 text-sm mb-4">
          Multi-dimensional comparison of leading programming languages
        </p>
        <LiquidGlassCard draggable={false}>
          <LanguageRadarComparison languages={languages} />
        </LiquidGlassCard>
      </section>

      {/* Rankings */}
      <section>
        <h2 className="text-2xl font-bold mb-4">Language Rankings</h2>
        <LiquidGlassCard draggable={false}>
          <LanguageTable languages={languages} />
        </LiquidGlassCard>
      </section>
    </section>
  );
}
