import { cache } from "react";

const GITHUB_API = "https://api.github.com";

export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  followers: number;
  following: number;
  public_repos: number;
  public_gists?: number;
}

export interface GitHubEvent {
  id: string;
  type: string;
  repo: {
    name: string;
  };
  created_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  html_url: string;
  updated_at: string;
  created_at: string;
}

export interface RepoDetails extends GitHubRepo {
  subscribers_count?: number;
  watchers_count?: number;
  open_issues_count?: number;
  size?: number;
  default_branch?: string;
}

export interface PRStats {
  open: number;
  closed: number;
  merged: number;
  avgMergeTime: number;
}

export interface IssueStats {
  open: number;
  closed: number;
  labels: Record<string, number>;
}

export interface GitHubRelease {
  id: number;
  tag_name: string;
  published_at: string | null;
  body: string | null;
}

export interface GitHubContributor {
  login?: string;
  contributions?: number;
  avatar_url?: string;
}

export interface Collaborator {
  login: string;
  contributions: number;
  avatar_url?: string;
}

export interface GrowthPoint {
  date: string;
  followers: number;
  stars: number;
  repos: number;
}

function getGitHubHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN?.trim();
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "github-analytics-app",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchGitHub<T>(url: string, errorLabel: string): Promise<T> {
  const res = await fetch(url, {
    headers: getGitHubHeaders(),
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error("GitHub resource not found");
    }
    if (res.status === 401) {
      throw new Error("GitHub API authentication failed. Please check GITHUB_TOKEN.");
    }
    throw new Error(`${errorLabel}: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const getGitHubUser = cache(
  async (username: string): Promise<GitHubUser> => {
    const clean = username.trim();
    if (!clean) {
      throw new Error("Username is required");
    }
    return fetchGitHub<GitHubUser>(
      `${GITHUB_API}/users/${encodeURIComponent(clean)}`,
      "Failed to fetch user"
    );
  }
);

export const getGitHubEvents = cache(
  async (username: string): Promise<GitHubEvent[]> => {
    try {
      const clean = username.trim();
      if (!clean) return [];
      const data = await fetchGitHub<unknown>(
        `${GITHUB_API}/users/${encodeURIComponent(clean)}/events/public?per_page=30`,
        "Failed to fetch events"
      );
      return Array.isArray(data) ? (data as GitHubEvent[]) : [];
    } catch (error) {
      console.error("Error fetching GitHub events:", error);
      return [];
    }
  }
);

export const getGitHubRepos = cache(
  async (username: string): Promise<GitHubRepo[]> => {
    const clean = username.trim();
    if (!clean) {
      throw new Error("Username is required");
    }
    const data = await fetchGitHub<unknown>(
      `${GITHUB_API}/users/${encodeURIComponent(clean)}/repos?per_page=100&sort=updated`,
      "Failed to fetch repositories"
    );
    return Array.isArray(data) ? (data as GitHubRepo[]) : [];
  }
);

interface GitHubCommitApiItem {
  commit?: {
    author?: {
      date?: string;
    };
  };
}

export const getCommitActivity = cache(
  async (username: string): Promise<Record<string, number>> => {
    try {
      const repos = await getGitHubRepos(username).catch(() => []);
      if (repos.length === 0) return {};

      const encodedUser = encodeURIComponent(username.trim());
      const activity: Record<string, number> = {};
      const headers = getGitHubHeaders();

      await Promise.all(
        repos.slice(0, 10).map(async (repo) => {
          try {
            const res = await fetch(
              `${GITHUB_API}/repos/${encodedUser}/${encodeURIComponent(repo.name)}/commits?per_page=30`,
              { headers, next: { revalidate: 3600 } }
            );

            if (!res.ok) return;

            const commits: unknown = await res.json();
            if (Array.isArray(commits)) {
              (commits as GitHubCommitApiItem[]).forEach((c) => {
                if (typeof c?.commit?.author?.date === "string") {
                  const date = c.commit.author.date.slice(0, 10);
                  activity[date] = (activity[date] || 0) + 1;
                }
              });
            }
          } catch (error) {
            console.error(`Error fetching commits for ${repo.name}:`, error);
          }
        })
      );

      return activity;
    } catch (error) {
      console.error("Error in getCommitActivity:", error);
      return {};
    }
  }
);

export const getHourlyActivity = cache(
  async (username: string): Promise<Record<number, number>> => {
    try {
      const repos = await getGitHubRepos(username).catch(() => []);
      if (repos.length === 0) return {};

      const encodedUser = encodeURIComponent(username.trim());
      const hourlyActivity: Record<number, number> = {};
      const headers = getGitHubHeaders();

      await Promise.all(
        repos.slice(0, 10).map(async (repo) => {
          try {
            const res = await fetch(
              `${GITHUB_API}/repos/${encodedUser}/${encodeURIComponent(repo.name)}/commits?per_page=100`,
              { headers, next: { revalidate: 3600 } }
            );

            if (!res.ok) return;

            const commits: unknown = await res.json();
            if (Array.isArray(commits)) {
              (commits as GitHubCommitApiItem[]).forEach((c) => {
                if (typeof c?.commit?.author?.date === "string") {
                  const date = new Date(c.commit.author.date);
                  if (!Number.isNaN(date.getTime())) {
                    const hour = date.getUTCHours();
                    hourlyActivity[hour] = (hourlyActivity[hour] || 0) + 1;
                  }
                }
              });
            }
          } catch (error) {
            console.error(
              `Error fetching hourly activity for ${repo.name}:`,
              error
            );
          }
        })
      );

      return hourlyActivity;
    } catch (error) {
      console.error("Error in getHourlyActivity:", error);
      return {};
    }
  }
);

function formatUTCDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function isConsecutiveUTC(date1: string, date2: string): boolean {
  const d1 = new Date(`${date1}T00:00:00Z`);
  d1.setUTCDate(d1.getUTCDate() + 1);
  return formatUTCDate(d1) === date2;
}

export async function getStreakData(
  username: string,
  preloadedActivity?: Record<string, number>
): Promise<{
  currentStreak: number;
  longestStreak: number;
  totalDays: number;
}> {
  try {
    const activity =
      preloadedActivity ?? (await getCommitActivity(username).catch(() => ({})));
    const dates = Object.keys(activity).sort();
    const dateSet = new Set(dates);

    if (dates.length === 0) {
      return { currentStreak: 0, longestStreak: 0, totalDays: 0 };
    }

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    const now = new Date();
    const checkDate = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );

    // Allow active streak ending yesterday if no commit recorded today yet (UTC)
    if (!dateSet.has(formatUTCDate(checkDate))) {
      checkDate.setUTCDate(checkDate.getUTCDate() - 1);
    }

    while (dateSet.has(formatUTCDate(checkDate))) {
      currentStreak++;
      checkDate.setUTCDate(checkDate.getUTCDate() - 1);
    }

    for (let i = 0; i < dates.length; i++) {
      if (i === 0 || isConsecutiveUTC(dates[i - 1], dates[i])) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    return {
      currentStreak,
      longestStreak,
      totalDays: dates.length,
    };
  } catch (error) {
    console.error("Error in getStreakData:", error);
    return { currentStreak: 0, longestStreak: 0, totalDays: 0 };
  }
}

export async function getRepoDetails(
  username: string,
  repoName: string
): Promise<RepoDetails> {
  return fetchGitHub<RepoDetails>(
    `${GITHUB_API}/repos/${encodeURIComponent(username.trim())}/${encodeURIComponent(repoName.trim())}`,
    "Failed to fetch repository"
  );
}

interface GitHubPullApiItem {
  state?: string;
  created_at?: string;
  merged_at?: string | null;
}

export async function getPRStats(
  username: string,
  repoName: string
): Promise<PRStats> {
  try {
    const res = await fetch(
      `${GITHUB_API}/repos/${encodeURIComponent(username.trim())}/${encodeURIComponent(repoName.trim())}/pulls?state=all&per_page=100`,
      { headers: getGitHubHeaders(), next: { revalidate: 3600 } }
    );

    if (!res.ok) return { open: 0, closed: 0, merged: 0, avgMergeTime: 0 };

    const prs: unknown = await res.json();
    if (!Array.isArray(prs)) {
      return { open: 0, closed: 0, merged: 0, avgMergeTime: 0 };
    }

    const items = prs as GitHubPullApiItem[];
    const open = items.filter((pr) => pr.state === "open").length;
    const closed = items.filter(
      (pr) => pr.state === "closed" && !pr.merged_at
    ).length;
    const mergedPRs = items.filter((pr) => Boolean(pr.merged_at));
    const merged = mergedPRs.length;

    const mergeTimes = mergedPRs
      .map((pr) => {
        if (!pr.created_at || !pr.merged_at) return null;
        const created = new Date(pr.created_at);
        const mergedAt = new Date(pr.merged_at);
        if (Number.isNaN(created.getTime()) || Number.isNaN(mergedAt.getTime())) {
          return null;
        }
        return (mergedAt.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
      })
      .filter((t): t is number => t !== null);

    const avgMergeTime =
      mergeTimes.length > 0
        ? mergeTimes.reduce((sum, time) => sum + time, 0) / mergeTimes.length
        : 0;

    return {
      open,
      closed,
      merged,
      avgMergeTime: Math.round(avgMergeTime * 10) / 10,
    };
  } catch {
    return { open: 0, closed: 0, merged: 0, avgMergeTime: 0 };
  }
}

interface GitHubIssueApiItem {
  state?: string;
  pull_request?: unknown;
  labels?: Array<{ name?: string }>;
}

export async function getIssues(
  username: string,
  repoName: string
): Promise<IssueStats> {
  try {
    const res = await fetch(
      `${GITHUB_API}/repos/${encodeURIComponent(username.trim())}/${encodeURIComponent(repoName.trim())}/issues?state=all&per_page=100`,
      { headers: getGitHubHeaders(), next: { revalidate: 3600 } }
    );

    if (!res.ok) return { open: 0, closed: 0, labels: {} };

    const raw: unknown = await res.json();
    if (!Array.isArray(raw)) return { open: 0, closed: 0, labels: {} };

    // GitHub's /issues endpoint includes pull requests; exclude them.
    const issues = (raw as GitHubIssueApiItem[]).filter(
      (issue) => !issue.pull_request
    );

    const open = issues.filter((issue) => issue.state === "open").length;
    const closed = issues.filter((issue) => issue.state === "closed").length;

    const labels: Record<string, number> = {};
    issues.forEach((issue) => {
      if (Array.isArray(issue.labels)) {
        issue.labels.forEach((label) => {
          if (label?.name) {
            labels[label.name] = (labels[label.name] || 0) + 1;
          }
        });
      }
    });

    return { open, closed, labels };
  } catch {
    return { open: 0, closed: 0, labels: {} };
  }
}

export async function getReleases(
  username: string,
  repoName: string
): Promise<GitHubRelease[]> {
  try {
    const res = await fetch(
      `${GITHUB_API}/repos/${encodeURIComponent(username.trim())}/${encodeURIComponent(repoName.trim())}/releases?per_page=20`,
      { headers: getGitHubHeaders(), next: { revalidate: 3600 } }
    );

    if (!res.ok) return [];

    const data: unknown = await res.json();
    return Array.isArray(data) ? (data as GitHubRelease[]) : [];
  } catch {
    return [];
  }
}

export async function getContributors(
  username: string,
  repoName: string
): Promise<GitHubContributor[]> {
  try {
    const res = await fetch(
      `${GITHUB_API}/repos/${encodeURIComponent(username.trim())}/${encodeURIComponent(repoName.trim())}/contributors?per_page=30`,
      { headers: getGitHubHeaders(), next: { revalidate: 3600 } }
    );

    if (!res.ok) return [];

    const data: unknown = await res.json();
    return Array.isArray(data) ? (data as GitHubContributor[]) : [];
  } catch {
    return [];
  }
}

export async function getCollaborators(
  username: string
): Promise<Collaborator[]> {
  try {
    const repos = await getGitHubRepos(username).catch(() => []);
    if (repos.length === 0) return [];

    const cleanUser = username.trim();
    const encodedUser = encodeURIComponent(cleanUser);
    const collaborators: Record<
      string,
      { contributions: number; avatar_url?: string }
    > = {};
    const headers = getGitHubHeaders();

    await Promise.all(
      repos.slice(0, 20).map(async (repo) => {
        try {
          const res = await fetch(
            `${GITHUB_API}/repos/${encodedUser}/${encodeURIComponent(repo.name)}/contributors?per_page=10`,
            { headers, next: { revalidate: 3600 } }
          );

          if (!res.ok) return;

          const contributors: unknown = await res.json();
          if (Array.isArray(contributors)) {
            (contributors as GitHubContributor[]).forEach((contributor) => {
              if (
                contributor?.login &&
                contributor.login.toLowerCase() !== cleanUser.toLowerCase()
              ) {
                if (!collaborators[contributor.login]) {
                  collaborators[contributor.login] = {
                    contributions: 0,
                    avatar_url: contributor.avatar_url,
                  };
                }
                collaborators[contributor.login].contributions +=
                  contributor.contributions || 0;
              }
            });
          }
        } catch (error) {
          console.error(
            `Error fetching collaborators for ${repo.name}:`,
            error
          );
        }
      })
    );

    return Object.entries(collaborators)
      .map(([login, data]) => ({
        login,
        contributions: data.contributions,
        avatar_url: data.avatar_url,
      }))
      .sort((a, b) => b.contributions - a.contributions)
      .slice(0, 30);
  } catch (error) {
    console.error("Error in getCollaborators:", error);
    return [];
  }
}

export async function getGrowthMetrics(
  username: string,
  preloadedUser?: GitHubUser,
  preloadedRepos?: GitHubRepo[]
): Promise<GrowthPoint[]> {
  try {
    const user = preloadedUser ?? (await getGitHubUser(username).catch(() => null));
    const repos = preloadedRepos ?? (await getGitHubRepos(username).catch(() => []));

    if (!user || repos.length === 0) {
      return [];
    }

    const totalStars = repos.reduce(
      (sum, repo) => sum + (repo.stargazers_count || 0),
      0
    );

    // GitHub's REST API does not expose historical follower/star counts;
    // generate an illustrative linear trajectory labeled as estimated in the UI.
    const now = new Date();
    const months = Array.from({ length: 12 }, (_, i) => {
      const date = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (11 - i), 1)
      );
      return {
        date: date.toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        }),
        followers: Math.round((user.followers || 0) * (0.3 + (i / 11) * 0.7)),
        stars: Math.round(totalStars * (0.2 + (i / 11) * 0.8)),
        repos: Math.round((user.public_repos || 0) * (0.4 + (i / 11) * 0.6)),
      };
    });

    return months;
  } catch (error) {
    console.error("Error in getGrowthMetrics:", error);
    return [];
  }
}
