import { NextResponse } from "next/server";
import {
  getTrendingRepos,
  getLanguageStats,
  getGlobalDashboard,
  getRepoStats,
  GitHubApiError,
} from "@/lib/global";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "dashboard";

  try {
    switch (type) {
      case "trending":
        return NextResponse.json({
          repos: await getTrendingRepos(),
        });

      case "languages":
        return NextResponse.json({
          languages: await getLanguageStats(),
        });

      case "dashboard":
        return NextResponse.json(await getGlobalDashboard());

      case "repo": {
        const name = searchParams.get("name")?.trim();

        if (!name) {
          return NextResponse.json(
            { error: "Repository name is required (owner/repo)" },
            { status: 400 }
          );
        }

        const repo = await getRepoStats(name);
        return NextResponse.json({ repo });
      }

      default:
        return NextResponse.json(
          { error: "Invalid global analytics type" },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Global API error:", error);

    if (error instanceof GitHubApiError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }

    if (error instanceof Error && error.message === "Invalid repository name format") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Failed to fetch global analytics" },
      { status: 500 }
    );
  }
}
