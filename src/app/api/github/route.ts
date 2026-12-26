import { NextResponse } from "next/server";

const ALLOWED_TYPES = new Set(["user", "repos", "events"]);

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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawUsername = searchParams.get("username")?.trim();
  const type = searchParams.get("type") || "user";

  if (!rawUsername) {
    return NextResponse.json(
      { error: "Username is required" },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.has(type)) {
    return NextResponse.json(
      { error: "Invalid request type" },
      { status: 400 }
    );
  }

  const encodedUsername = encodeURIComponent(rawUsername);
  let url = "";

  if (type === "repos") {
    url = `https://api.github.com/users/${encodedUsername}/repos?per_page=100&sort=updated`;
  } else if (type === "events") {
    url = `https://api.github.com/users/${encodedUsername}/events/public?per_page=30`;
  } else {
    url = `https://api.github.com/users/${encodedUsername}`;
  }

  try {
    const response = await fetch(url, {
      headers: getGitHubHeaders(),
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      console.error(`GitHub API error: ${response.status} - ${errorText}`);

      if (response.status === 404) {
        return NextResponse.json(
          { error: "GitHub user not found" },
          { status: 404 }
        );
      }

      if (response.status === 401) {
        return NextResponse.json(
          { error: "GitHub API authentication failed. Please check GITHUB_TOKEN." },
          { status: 401 }
        );
      }

      return NextResponse.json(
        { error: `GitHub API error: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error in GitHub API route:", error);
    return NextResponse.json(
      {
        error: "Something went wrong",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
