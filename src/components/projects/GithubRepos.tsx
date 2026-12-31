import { ArrowUpRight, Star } from "lucide-react";
import { GithubIcon } from "@/components/ui/BrandIcons";

interface GithubRepo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  fork: boolean;
  archived: boolean;
  pushed_at: string | null;
  topics?: string[];
}

const MAX_REPOS = 6;

async function fetchGithubRepos(): Promise<GithubRepo[] | null> {
  const username = process.env.GITHUB_USERNAME?.trim();
  if (!username) return null;

  try {
    const token = process.env.GITHUB_TOKEN?.trim();
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        next: { revalidate: 3600 },
      },
    );
    if (!response.ok) return null;
    const data: unknown = await response.json();
    if (!Array.isArray(data)) return null;

    return (data as GithubRepo[])
      .filter((repo) => !repo.fork && !repo.archived)
      .slice(0, MAX_REPOS);
  } catch {
    return null;
  }
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <section
      aria-labelledby="github-strip-heading"
      className="panel relative mt-10 overflow-hidden p-5 sm:p-6"
    >
      <div className="flex flex-col gap-2 border-b border-border/60 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="mono-label text-[10px] text-cyan">Open source · Live from GitHub</span>
          <h3
            id="github-strip-heading"
            className="mt-1.5 font-display text-xl font-semibold tracking-tight"
          >
            GitHub repositories
          </h3>
        </div>
        <p className="text-xs leading-relaxed text-muted">
          Latest public repositories, refreshed hourly.
        </p>
      </div>
      {children}
    </section>
  );
}

/** Streamed skeleton shown while the GitHub request resolves. */
export function GithubReposSkeleton() {
  return (
    <Shell>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <li
            key={index}
            className="rounded-[12px] border border-border/60 bg-bg/30 p-4"
          >
            <div className="h-4 w-1/2 animate-pulse rounded bg-surface-2" />
            <div className="mt-3 h-3 w-full animate-pulse rounded bg-surface-2" />
            <div className="mt-2 h-3 w-4/5 animate-pulse rounded bg-surface-2" />
            <div className="mt-5 h-3 w-1/3 animate-pulse rounded bg-surface-2" />
          </li>
        ))}
      </ul>
      <span className="sr-only">Loading GitHub repositories…</span>
    </Shell>
  );
}

/** Server component: fetches public repositories with hourly revalidation. */
export async function GithubRepos() {
  const username = process.env.GITHUB_USERNAME?.trim();

  if (!username) {
    return (
      <Shell>
        <div className="mt-4 flex flex-col items-start gap-2 rounded-[12px] border border-dashed border-border bg-bg/25 px-4 py-5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            <GithubIcon className="h-3.5 w-3.5" />
            GitHub pending
          </span>
          <p className="text-sm leading-relaxed text-muted">
            GitHub repositories will appear here once the profile is linked.
          </p>
        </div>
      </Shell>
    );
  }

  const repos = await fetchGithubRepos();

  if (!repos) {
    return (
      <Shell>
        <p className="mt-4 rounded-[12px] border border-dashed border-border bg-bg/25 px-4 py-5 text-sm leading-relaxed text-muted">
          GitHub repositories are temporarily unavailable. You can visit{" "}
          <a
            href={`https://github.com/${encodeURIComponent(username)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="link-accent"
          >
            github.com/{username}
          </a>{" "}
          directly.
        </p>
      </Shell>
    );
  }

  if (repos.length === 0) {
    return (
      <Shell>
        <p className="mt-4 rounded-[12px] border border-dashed border-border bg-bg/25 px-4 py-5 text-sm leading-relaxed text-muted">
          No public repositories are available to show yet.
        </p>
      </Shell>
    );
  }

  return (
    <Shell>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {repos.map((repo) => (
          <li key={repo.id} className="min-w-0">
            <a
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col rounded-[12px] border border-border/70 bg-bg/30 p-4 transition-[border-color,transform,background-color] duration-250 ease-signal hover:-translate-y-0.5 hover:border-amber/60 hover:bg-surface/60"
            >
              <span className="flex items-start justify-between gap-2">
                <span className="min-w-0 break-words font-display text-[15px] font-medium leading-snug text-fg transition-colors duration-150 group-hover:text-amber">
                  {repo.name}
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-muted transition-[transform,color] duration-250 ease-signal group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber"
                />
              </span>

              <span className="mt-2 line-clamp-3 min-h-[3.6em] text-[13px] leading-relaxed text-muted">
                {repo.description?.trim() || "No description provided."}
              </span>

              <span className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-4 font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
                {repo.language ? (
                  <span className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-cyan" />
                    {repo.language}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1">
                  <Star aria-hidden="true" className="h-3 w-3" />
                  {repo.stargazers_count}
                  <span className="sr-only"> stars</span>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
