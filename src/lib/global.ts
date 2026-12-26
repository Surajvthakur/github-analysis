const GITHUB_API = "https://api.github.com";
const REVALIDATE_TIME = 60 * 60 * 6; // 6 hours

export class GitHubApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
  }
}

export interface TrendingRepo {
  name: string;
  stars: number;
  forks: number;
  language: string | null;
  url: string;
  updated_at: string;
}

export interface LanguageStat {
  language: string;
  repoCount: number;
  totalStars: number;
  totalBytes?: number;
  percentage?: number;
}

export interface EcosystemInsight {
  title: string;
  value: string;
  description: string;
}

export interface RepoSummary {
  name: string;
  stars: number;
  forks: number;
  openIssues: number;
  watchers: number;
  updatedAt: string;
  sizeKB: number;
  language: string | null;
  url: string;
  description: string | null;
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

async function githubFetch<T = unknown>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: getGitHubHeaders(),
    next: { revalidate: REVALIDATE_TIME },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "Unknown error");
    const message =
      res.status === 401
        ? "GitHub API authentication failed. Please check GITHUB_TOKEN."
        : `GitHub API error ${res.status}: ${text}`;
    throw new GitHubApiError(message, res.status);
  }

  return res.json() as Promise<T>;
}

/* -------------------------------------------------
   TRENDING REPOSITORIES (RELEVANCE-BASED)
-------------------------------------------------- */

interface SearchReposResponse {
  items?: Array<{
    full_name: string;
    stargazers_count: number;
    forks_count: number;
    language: string | null;
    html_url: string;
    updated_at: string;
  }>;
}

export async function getTrendingRepos(limit = 10): Promise<TrendingRepo[]> {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 30);

  const query = [
    "stars:>10000",
    `pushed:>${since.toISOString().split("T")[0]}`,
  ].join(" ");

  const data = await githubFetch<SearchReposResponse>(
    `${GITHUB_API}/search/repositories?q=${encodeURIComponent(
      query
    )}&sort=stars&order=desc&per_page=${limit}`
  );

  const items = Array.isArray(data.items) ? data.items : [];

  return items.map((repo) => ({
    name: repo.full_name,
    stars: repo.stargazers_count ?? 0,
    forks: repo.forks_count ?? 0,
    language: repo.language ?? null,
    url: repo.html_url,
    updated_at: repo.updated_at,
  }));
}

/* -------------------------------------------------
   LANGUAGE POPULARITY (GLOBAL)
-------------------------------------------------- */

export async function getLanguageStats(): Promise<LanguageStat[]> {
  const pages = [1, 2, 3, 4, 5]; // 5 pages x 100 repos = 500 top repos
  const allRepos: NonNullable<SearchReposResponse["items"]> = [];
  let lastError: unknown = null;
  let succeededPages = 0;

  for (const page of pages) {
    try {
      const repoData = await githubFetch<SearchReposResponse>(
        `${GITHUB_API}/search/repositories?q=stars:>500&sort=stars&order=desc&per_page=100&page=${page}`
      );
      succeededPages += 1;
      if (Array.isArray(repoData.items)) {
        allRepos.push(...repoData.items);
      }
    } catch (error) {
      lastError = error;
      console.error(`Failed to fetch page ${page}:`, error);
      // Stop early on auth failure instead of hammering 4 more pages
      if (error instanceof GitHubApiError && error.status === 401) {
        break;
      }
    }
  }

  if (succeededPages === 0 && lastError) {
    throw lastError;
  }

  const languageMap: Record<string, { repoCount: number; totalStars: number }> =
    {};

  for (const repo of allRepos) {
    const lang = repo.language;
    if (!lang) continue;

    if (!languageMap[lang]) {
      languageMap[lang] = { repoCount: 0, totalStars: 0 };
    }
    languageMap[lang].repoCount += 1;
    languageMap[lang].totalStars += repo.stargazers_count || 0;
  }

  const totalCategorizedRepos = Object.values(languageMap).reduce(
    (sum, stats) => sum + stats.repoCount,
    0
  );

  return Object.entries(languageMap)
    .map(([language, stats]) => ({
      language,
      repoCount: stats.repoCount,
      totalStars: stats.totalStars,
      percentage:
        totalCategorizedRepos > 0
          ? Number(((stats.repoCount / totalCategorizedRepos) * 100).toFixed(2))
          : 0,
    }))
    .sort((a, b) => b.repoCount - a.repoCount);
}

/* -------------------------------------------------
   GLOBAL DASHBOARD SUMMARY
-------------------------------------------------- */

export async function getGlobalDashboard(): Promise<{
  trending: TrendingRepo[];
  languages: LanguageStat[];
  insights: EcosystemInsight[];
}> {
  const [trending, languages] = await Promise.all([
    getTrendingRepos(5),
    getLanguageStats(),
  ]);

  return {
    trending,
    languages,
    insights: generateInsights(trending, languages),
  };
}

/* -------------------------------------------------
   INSIGHTS (RULE-BASED)
-------------------------------------------------- */

function generateInsights(
  trending: TrendingRepo[],
  languages: LanguageStat[]
): EcosystemInsight[] {
  const insights: EcosystemInsight[] = [];

  const topLang = [...languages].sort((a, b) => b.repoCount - a.repoCount)[0];
  if (topLang) {
    insights.push({
      title: "Most Popular Language",
      value: topLang.language,
      description: `${topLang.language} leads with ${topLang.repoCount.toLocaleString("en-US")} of the top repositories.`,
    });
  }

  const topStarredLang = [...languages].sort(
    (a, b) => b.totalStars - a.totalStars
  )[0];
  if (topStarredLang) {
    insights.push({
      title: "Most Starred Language",
      value: topStarredLang.language,
      description: `Repositories in ${topStarredLang.language} hold ${topStarredLang.totalStars.toLocaleString("en-US")} combined stars.`,
    });
  }

  const hottestRepo = trending[0];
  if (hottestRepo) {
    insights.push({
      title: "Hottest Repository",
      value: hottestRepo.name,
      description: `This repo leads the charts with ${hottestRepo.stars.toLocaleString("en-US")} stars.`,
    });
  }

  return insights;
}

/* -------------------------------------------------
   REPOSITORY ANALYTICS (SINGLE REPO)
-------------------------------------------------- */

interface GitHubRepoApiResponse {
  full_name: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  subscribers_count: number;
  updated_at: string;
  size: number;
  language: string | null;
  html_url: string;
  description: string | null;
}

export async function getRepoStats(repoFullName: string): Promise<RepoSummary> {
  const parts = repoFullName.trim().split("/");
  if (
    parts.length !== 2 ||
    !parts[0] ||
    !parts[1] ||
    parts.some((p) => p === "." || p === ".." || /\s/.test(p))
  ) {
    throw new Error("Invalid repository name format");
  }

  const [owner, repo] = parts;
  const data = await githubFetch<GitHubRepoApiResponse>(
    `${GITHUB_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
  );

  return {
    name: data.full_name,
    stars: data.stargazers_count ?? 0,
    forks: data.forks_count ?? 0,
    openIssues: data.open_issues_count ?? 0,
    watchers: data.subscribers_count ?? 0,
    updatedAt: data.updated_at,
    sizeKB: data.size ?? 0,
    language: data.language ?? null,
    url: data.html_url,
    description: data.description ?? null,
  };
}
