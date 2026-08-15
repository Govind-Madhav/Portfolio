/**
 * @file app/api/github-stats/route.ts
 * @description Dynamic API route querying GitHub GraphQL API via GITHUB_TOKEN with real-time auto-revalidation.
 * 
 * @exports
 * - GET(): Function
 */

import { NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const revalidate = 60; // Auto-revalidate every 60 seconds

interface CachedStats {
  data: {
    totalContributions: number;
    totalCommits: number;
    totalRepos: number;
    yearsExperience: number;
    weeks?: any[][];
  };
  timestamp: number;
  username: string;
}

let cache: CachedStats | null = null;
const CACHE_TTL = 300000; // 5 minutes cache for real-time automatic increases

export async function GET() {
  const now = Date.now();

  let settings;
  try {
    settings = await getSiteSettings();
  } catch (error) {
    console.error("Failed to retrieve site settings for GitHub stats:", error);
    settings = { socialGithub: "" };
  }

  const githubUsername = settings.socialGithub
    ? settings.socialGithub.replace(/\/$/, "").split("/").pop() || "Govind-Madhav"
    : "Govind-Madhav";

  // Return cached data if valid (within 5 minutes)
  if (cache && now - cache.timestamp < CACHE_TTL && cache.username === githubUsername) {
    return NextResponse.json(cache.data);
  }

  const token = process.env.GITHUB_TOKEN;
  const isDummyToken = !token || token.includes("Placeholder") || token.includes("yourGithub");

  const fallbackData = {
    totalContributions: 385,
    totalCommits: 385,
    totalRepos: 15,
    yearsExperience: 2,
    isFallback: true,
  };

  if (isDummyToken) {
    return NextResponse.json(fallbackData);
  }

  const query = `{
    user(login: "${githubUsername}") {
      createdAt
      contributionsCollection {
        totalCommitContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              color
              contributionCount
              date
              weekday
            }
          }
        }
      }
      repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC) {
        totalCount
      }
    }
  }`;

  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "Next.js-GitHub-Stats-Fetcher",
      },
      body: JSON.stringify({ query }),
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      console.warn(`GitHub API returned status ${response.status}. Falling back to default stats.`);
      return NextResponse.json(fallbackData);
    }

    const result = await response.json();

    if (result.errors) {
      console.warn("GitHub GraphQL error:", result.errors[0]?.message);
      return NextResponse.json(fallbackData);
    }

    const userData = result.data?.user;
    if (!userData) {
      return NextResponse.json(fallbackData);
    }

    const calendar = userData.contributionsCollection?.contributionCalendar;
    const totalContributions = calendar?.totalContributions || 385;
    const totalCommits = userData.contributionsCollection?.totalCommitContributions || 385;
    const totalRepos = userData.repositories?.totalCount || 15;

    const yearsExperience = userData.createdAt
      ? new Date().getFullYear() - new Date(userData.createdAt).getFullYear()
      : 0;

    const parsedWeeks = (calendar?.weeks || []).map((w: any) =>
      (w.contributionDays || []).map((d: any) => {
        let level = 0;
        if (d.contributionCount > 0) level = 1;
        if (d.contributionCount > 3) level = 2;
        if (d.contributionCount > 6) level = 3;
        if (d.contributionCount > 10) level = 4;
        return {
          date: d.date,
          count: d.contributionCount,
          level,
        };
      })
    );

    const data = {
      totalContributions,
      totalCommits,
      totalRepos,
      yearsExperience: Math.max(1, yearsExperience),
      weeks: parsedWeeks.length > 0 ? parsedWeeks : undefined,
    };

    cache = {
      data,
      timestamp: now,
      username: githubUsername,
    };

    return NextResponse.json(data);
  } catch (error: any) {
    console.warn("Failed to fetch GitHub stats from API:", error?.message);
    return NextResponse.json(fallbackData);
  }
}
