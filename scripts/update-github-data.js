const fs = require('fs');
const path = require('path');

async function updateData() {
  const token = process.env.GITHUB_TOKEN || 'REDACTED';
  const query = `{
    user(login: "Govind-Madhav") {
      contributionsCollection {
        totalCommitContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              weekday
            }
          }
        }
      }
    }
  }`;

  try {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Next.js-GitHub-Stats-Fetcher'
      },
      body: JSON.stringify({ query })
    });

    const data = await res.json();
    if (!data.data?.user) {
      console.error('GraphQL errors:', data.errors);
      return;
    }

    const calendar = data.data.user.contributionsCollection.contributionCalendar;
    const total = calendar.totalContributions;

    const weeks = calendar.weeks.map(w =>
      w.contributionDays.map(d => {
        let level = 0;
        if (d.contributionCount > 0) level = 1;
        if (d.contributionCount > 3) level = 2;
        if (d.contributionCount > 6) level = 3;
        if (d.contributionCount > 10) level = 4;
        return {
          date: d.date,
          count: d.contributionCount,
          level
        };
      })
    );

    const output = {
      username: "Govind-Madhav",
      total: total,
      generatedAt: new Date().toISOString().split('T')[0],
      weeks: weeks
    };

    const targetPath = path.join(process.cwd(), 'data', 'github-contributions.json');
    fs.writeFileSync(targetPath, JSON.stringify(output, null, 2), 'utf-8');
    console.log(`Successfully updated data/github-contributions.json with ${total} total contributions via GITHUB_TOKEN!`);
  } catch (err) {
    console.error('Failed to fetch via GITHUB_TOKEN:', err);
  }
}

updateData();
