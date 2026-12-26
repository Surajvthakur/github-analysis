import {
  getGitHubUser,
  getGitHubRepos,
  getCommitActivity,
  getHourlyActivity,
  getStreakData,
  getGrowthMetrics,
  getCollaborators,
} from "@/lib/github";
import AnimatedStats from "./AnimatedStats";
import RepoStatsChart from "./RepoStatsChart";
import LanguageTrendChart from "./LanguageTrendChart";
import EnhancedHeatmap from "./EnhancedHeatmap";
import RepoNetwork from "./RepoNetwork";
import SkillRadarChart from "./RadarChart";
import StarHistory from "./StarHistory";
import HourlyActivityChart from "./HourlyActivityChart";
import StreakTracker from "./StreakTracker";
import DeveloperScore from "./DeveloperScore";
import GrowthTrends from "./GrowthTrends";
import AchievementBadges from "./AchievementBadges";
import CollaborationNetwork from "./CollaborationNetwork";
import LiveActivityFeed from "./LiveActivityFeed";
import { calculateDeveloperScore } from "@/lib/analytics";
import { calculateAchievements } from "@/lib/gamification";
import { LiquidGlassCard } from "@/components/liquid-weather-glass";

interface UserDashboardProps {
  username: string;
}

export default async function UserDashboard({ username }: UserDashboardProps) {
  // Fetch core user/repos/commits first so derived helpers reuse them without duplicate API calls
  const [user, repos, commitActivity, hourlyActivity, collaborators] =
    await Promise.all([
      getGitHubUser(username),
      getGitHubRepos(username),
      getCommitActivity(username).catch(() => ({})),
      getHourlyActivity(username).catch(() => ({})),
      getCollaborators(username).catch(() => []),
    ]);

  const [streakData, growthData] = await Promise.all([
    getStreakData(username, commitActivity).catch(() => ({
      currentStreak: 0,
      longestStreak: 0,
      totalDays: 0,
    })),
    getGrowthMetrics(username, user, repos).catch(() => []),
  ]);

  const totalStars = repos.reduce(
    (sum, repo) => sum + (repo.stargazers_count || 0),
    0
  );
  const totalForks = repos.reduce(
    (sum, repo) => sum + (repo.forks_count || 0),
    0
  );
  const totalCommits = Object.values(commitActivity).reduce(
    (sum, count) => sum + (count as number),
    0
  );

  const stats = [
    {
      label: "Repositories",
      value: user.public_repos || 0,
      icon: "📦",
      color: "#3b82f6",
    },
    {
      label: "Total Stars",
      value: totalStars,
      icon: "⭐",
      color: "#f59e0b",
    },
    {
      label: "Total Forks",
      value: totalForks,
      icon: "🍴",
      color: "#10b981",
    },
    {
      label: "Followers",
      value: user.followers || 0,
      icon: "👥",
      color: "#8b5cf6",
    },
    {
      label: "Following",
      value: user.following || 0,
      icon: "🔗",
      color: "#ec4899",
    },
    {
      label: "Sampled Commits",
      value: totalCommits,
      icon: "💻",
      color: "#06b6d4",
    },
  ];

  const languageData: Record<
    string,
    { count: number; stars: number; forks: number }
  > = {};
  repos.forEach((repo) => {
    if (!repo.language) return;
    if (!languageData[repo.language]) {
      languageData[repo.language] = { count: 0, stars: 0, forks: 0 };
    }
    languageData[repo.language].count++;
    languageData[repo.language].stars += repo.stargazers_count || 0;
    languageData[repo.language].forks += repo.forks_count || 0;
  });

  const radarData = Object.entries(languageData)
    .map(([language, data]) => ({
      language,
      count: data.count,
      stars: data.stars,
      forks: data.forks,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const developerScore = calculateDeveloperScore({
    repos: user.public_repos || 0,
    stars: totalStars,
    forks: totalForks,
    followers: user.followers || 0,
    following: user.following || 0,
    commits: totalCommits,
    languages: Object.keys(languageData).length,
    contributions: totalCommits,
  });

  const achievements = calculateAchievements({
    repos: user.public_repos || 0,
    stars: totalStars,
    forks: totalForks,
    followers: user.followers || 0,
    commits: totalCommits,
    contributions: totalCommits,
  });

  return (
    <div id="dashboard" className="space-y-8">
      <AnimatedStats stats={stats} />

      <LiquidGlassCard className="p-6" draggable={false}>
        <DeveloperScore
          score={developerScore.score}
          breakdown={developerScore.breakdown}
          level={developerScore.level}
        />
      </LiquidGlassCard>

      <LiquidGlassCard className="p-6" draggable={false}>
        <StreakTracker
          currentStreak={streakData.currentStreak}
          longestStreak={streakData.longestStreak}
          totalDays={streakData.totalDays}
        />
      </LiquidGlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LiquidGlassCard className="p-6" draggable={false}>
          <RepoStatsChart repos={repos} />
        </LiquidGlassCard>

        <LiquidGlassCard className="p-6" draggable={false}>
          <StarHistory repos={repos} />
        </LiquidGlassCard>

        <LiquidGlassCard className="p-6" draggable={false}>
          <LanguageTrendChart repos={repos} />
        </LiquidGlassCard>

        <LiquidGlassCard className="p-6" draggable={false}>
          <EnhancedHeatmap data={commitActivity} />
        </LiquidGlassCard>

        <LiquidGlassCard className="p-6" draggable={false}>
          <RepoNetwork repos={repos} />
        </LiquidGlassCard>

        {radarData.length > 0 && (
          <LiquidGlassCard className="p-6" draggable={false}>
            <SkillRadarChart data={radarData} />
          </LiquidGlassCard>
        )}

        <LiquidGlassCard className="p-6" draggable={false}>
          <HourlyActivityChart data={hourlyActivity} />
        </LiquidGlassCard>
      </div>

      {growthData.length > 0 && (
        <LiquidGlassCard className="p-6" draggable={false}>
          <GrowthTrends data={growthData} />
        </LiquidGlassCard>
      )}

      <LiquidGlassCard className="p-6" draggable={false}>
        <AchievementBadges achievements={achievements} />
      </LiquidGlassCard>

      {collaborators.length > 0 && (
        <LiquidGlassCard className="p-6" draggable={false}>
          <CollaborationNetwork contributors={collaborators} />
        </LiquidGlassCard>
      )}

      <LiquidGlassCard className="p-6" draggable={false}>
        <LiveActivityFeed username={username} />
      </LiquidGlassCard>
    </div>
  );
}
