import RadarComparison from "@/app/components/compare/RadarComparison";
import { getGitHubRepos, getGitHubEvents, type GitHubUser } from "@/lib/github";

function normalize(value: number, max: number) {
  if (max <= 0 || !Number.isFinite(value)) return 0;
  return Math.round((Math.max(0, value) / max) * 100);
}

export default async function RadarStats({
  user1,
  user2,
  u1,
  u2,
}: {
  user1: string;
  user2: string;
  u1: GitHubUser;
  u2: GitHubUser;
}) {
  const [repos1, repos2, events1, events2] = await Promise.all([
    getGitHubRepos(user1).catch(() => []),
    getGitHubRepos(user2).catch(() => []),
    getGitHubEvents(user1).catch(() => []),
    getGitHubEvents(user2).catch(() => []),
  ]);

  const totalStars1 = repos1.reduce((s, r) => s + (r.stargazers_count || 0), 0);
  const totalStars2 = repos2.reduce((s, r) => s + (r.stargazers_count || 0), 0);

  const avgStars1 = totalStars1 / Math.max(repos1.length, 1);
  const avgStars2 = totalStars2 / Math.max(repos2.length, 1);

  const activity1 = events1.filter((e) =>
    ["PushEvent", "PullRequestEvent", "IssuesEvent"].includes(e.type)
  ).length;
  const activity2 = events2.filter((e) =>
    ["PushEvent", "PullRequestEvent", "IssuesEvent"].includes(e.type)
  ).length;

  const metrics = [
    { metric: "Influence", u1: u1.followers || 0, u2: u2.followers || 0 },
    { metric: "Library Size", u1: u1.public_repos || 0, u2: u2.public_repos || 0 },
    { metric: "Avg Quality", u1: avgStars1, u2: avgStars2 },
    { metric: "Total Impact", u1: totalStars1, u2: totalStars2 },
    { metric: "Recent Velocity", u1: activity1, u2: activity2 },
    { metric: "Documentation", u1: u1.public_gists || 0, u2: u2.public_gists || 0 },
  ];

  const sameUser = user1.toLowerCase() === user2.toLowerCase();
  const key1 = sameUser ? `${user1} (1)` : user1;
  const key2 = sameUser ? `${user2} (2)` : user2;

  const radarData = metrics.map((m) => {
    const max = Math.max(m.u1, m.u2);
    return {
      metric: m.metric,
      [key1]: normalize(m.u1, max),
      [key2]: normalize(m.u2, max),
    };
  });

  return (
    <div className="w-full py-6 flex flex-col items-center">
      <RadarComparison data={radarData} users={[user1, user2]} />
    </div>
  );
}
