import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const username = req.nextUrl.searchParams.get("username")?.trim() || "kaliraj-c";
  if (!/^[a-zA-Z0-9-]+$/.test(username)) {
    return NextResponse.json({ error: "Invalid GitHub username." }, { status: 400 });
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "kaliraj-portfolio" },
        next: { revalidate: 3600 },
      }),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=6`, {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "kaliraj-portfolio" },
        next: { revalidate: 3600 },
      }),
    ]);

    if (!userRes.ok) {
      return NextResponse.json({ available: false, username, profile: null, repos: [] });
    }

    const profile = await userRes.json();
    const reposRaw = reposRes.ok ? await reposRes.json() : [];
    const repos = Array.isArray(reposRaw)
      ? reposRaw
          .filter((r) => !r.fork)
          .slice(0, 6)
          .map((r) => ({
            id: r.id,
            name: r.name,
            description: r.description,
            htmlUrl: r.html_url,
            language: r.language,
            stargazersCount: r.stargazers_count,
            forksCount: r.forks_count,
            updatedAt: r.updated_at,
          }))
      : [];

    return NextResponse.json({
      available: true,
      username,
      profile: {
        login: profile.login,
        name: profile.name,
        avatarUrl: profile.avatar_url,
        htmlUrl: profile.html_url,
        bio: profile.bio,
        publicRepos: profile.public_repos,
        followers: profile.followers,
      },
      repos,
    });
  } catch {
    return NextResponse.json({ available: false, username, profile: null, repos: [] });
  }
}
