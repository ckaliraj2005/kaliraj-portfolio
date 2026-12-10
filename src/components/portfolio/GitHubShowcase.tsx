"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, GitFork, Github, Star, FolderGit2 } from "lucide-react";

interface RepoItem {
  id: number;
  name: string;
  description: string | null;
  htmlUrl: string;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
}

interface GitHubData {
  available: boolean;
  username: string;
  profile: {
    login: string;
    name: string | null;
    avatarUrl: string;
    htmlUrl: string;
    bio: string | null;
    publicRepos: number;
    followers: number;
  } | null;
  repos: RepoItem[];
}

export function GitHubShowcase({
  username,
  fallbackUrl,
}: {
  username: string;
  fallbackUrl?: string;
}) {
  const [data, setData] = useState<GitHubData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/github?username=${encodeURIComponent(username)}`)
      .then((r) => r.json())
      .then((json: GitHubData) => {
        if (active) setData(json);
      })
      .catch(() => {
        if (active) setData({ available: false, username, profile: null, repos: [] });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [username]);

  const profileUrl = data?.profile?.htmlUrl || fallbackUrl || `https://github.com/${username}`;

  return (
    <section id="github" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-blue-500">Open Source & Code</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">GitHub Activity</h2>
        </div>
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium transition hover:border-blue-500/50"
        >
          <Github className="h-4 w-4" />
          <span>@{username}</span>
          <ExternalLink className="h-3.5 w-3.5 opacity-60" />
        </a>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="surface-card h-36 animate-pulse rounded-2xl p-5" />
          ))}
        </div>
      ) : data?.available && data.repos.length > 0 ? (
        <div className="space-y-6">
          {data.profile && (
            <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
              <div className="flex items-center gap-4">
                <img
                  src={data.profile.avatarUrl}
                  alt={data.profile.login}
                  className="h-12 w-12 rounded-full border border-[var(--border-subtle)]"
                />
                <div>
                  <h3 className="font-semibold">{data.profile.name || data.profile.login}</h3>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {data.profile.bio || "Building full-stack and Java applications on GitHub."}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6 text-sm text-[var(--text-secondary)]">
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">{data.profile.publicRepos}</span>{" "}
                  Repositories
                </div>
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">{data.profile.followers}</span>{" "}
                  Followers
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.repos.map((repo) => (
              <a
                key={repo.id}
                href={repo.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="surface-card group flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-blue-500/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-medium text-[var(--text-primary)] group-hover:text-blue-400">
                      <FolderGit2 className="h-4 w-4 text-blue-500" />
                      <span className="truncate">{repo.name}</span>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-40 group-hover:opacity-100" />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-[var(--text-secondary)]">
                    {repo.description || "Software development repository."}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span className="font-mono">{repo.language || "Code"}</span>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5" />
                      {repo.stargazersCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="h-3.5 w-3.5" />
                      {repo.forksCount}
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      ) : (
        <div className="surface-card flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold">Explore Repositories on GitHub</h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              View source code, commit history, and project documentation on @{username}&apos;s GitHub profile.
            </p>
          </div>
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500"
          >
            <Github className="h-4 w-4" />
            <span>Visit GitHub Profile</span>
          </a>
        </div>
      )}
    </section>
  );
}
