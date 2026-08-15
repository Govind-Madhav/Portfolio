const fs = require('fs');
const path = require('path');

async function updateData() {
  try {
    const res = await fetch('https://github-contributions-api.jogruber.de/v4/Govind-Madhav?y=last');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();

    const days = data.contributions; // array of { date: 'YYYY-MM-DD', count: N, level: 0..4 }
    
    // Group days into weeks (7 days per week)
    const weeks = [];
    let currentWeek = [];

    days.forEach((day, index) => {
      currentWeek.push({
        date: day.date,
        count: day.count,
        level: day.level
      });

      if (currentWeek.length === 7 || index === days.length - 1) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    });

    const output = {
      username: "Govind-Madhav",
      total: data.total?.lastYear || 295,
      generatedAt: new Date().toISOString().split('T')[0],
      weeks: weeks
    };

    const targetPath = path.join(process.cwd(), 'data', 'github-contributions.json');
    fs.writeFileSync(targetPath, JSON.stringify(output, null, 2), 'utf-8');
    console.log(`Successfully updated data/github-contributions.json with ${days.length} days and ${weeks.length} weeks!`);
  } catch (err) {
    console.error('Failed to update GitHub data:', err);
  }
}

updateData();
