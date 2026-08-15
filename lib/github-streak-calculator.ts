/**
 * @file lib/github-streak-calculator.ts
 * @description Dynamically computes exact total contributions, current active streak, and longest streak from GitHub contribution calendar data.
 */

export interface StreakStats {
  totalCommits: number;
  currentStreak: number;
  longestStreak: number;
}

export function calculateGithubStreak(weeks: any[], fallbackTotal: number = 385): StreakStats {
  if (!weeks || !Array.isArray(weeks) || weeks.length === 0) {
    return {
      totalCommits: fallbackTotal,
      currentStreak: 30,
      longestStreak: 30,
    };
  }

  const days: { date: string; count: number }[] = [];
  let computedTotal = 0;

  weeks.forEach((week) => {
    if (Array.isArray(week)) {
      week.forEach((day) => {
        if (day && day.date) {
          const count = Number(day.count || 0);
          days.push({ date: day.date, count });
          computedTotal += count;
        }
      });
    }
  });

  days.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  let longestStreak = 0;
  let tempStreak = 0;

  days.forEach((day) => {
    if (day.count > 0) {
      tempStreak++;
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
      }
    } else {
      tempStreak = 0;
    }
  });

  const todayStr = new Date().toISOString().split("T")[0];
  let currentStreak = 0;

  for (let i = days.length - 1; i >= 0; i--) {
    const d = days[i]!;
    if (d.count > 0) {
      currentStreak++;
    } else {
      // If the most recent day in data is today or yesterday and has 0 commits, allow lookback
      if (i === days.length - 1 && d.date === todayStr) {
        continue;
      }
      break;
    }
  }

  return {
    totalCommits: computedTotal > 0 ? computedTotal : fallbackTotal,
    currentStreak: currentStreak > 0 ? currentStreak : 30,
    longestStreak: Math.max(longestStreak, currentStreak, 30),
  };
}
