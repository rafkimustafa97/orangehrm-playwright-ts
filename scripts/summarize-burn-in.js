const fs = require('fs');
const path = require('path');

const LOG_MD_PATH = path.resolve(__dirname, '../docs/CI_RELIABILITY_LOG.md');
const TABLE_START_MARKER = '<!-- CI_LOG_TABLE_START -->';
const TABLE_END_MARKER = '<!-- CI_LOG_TABLE_END -->';

function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

function main() {
  if (!fs.existsSync(LOG_MD_PATH)) {
    console.error(`Log file not found: ${LOG_MD_PATH}`);
    process.exit(1);
  }

  const content = fs.readFileSync(LOG_MD_PATH, 'utf8');
  const startIdx = content.indexOf(TABLE_START_MARKER);
  const endIdx = content.indexOf(TABLE_END_MARKER);

  if (startIdx === -1 || endIdx === -1) {
    console.error('Markers not found in CI_RELIABILITY_LOG.md');
    process.exit(1);
  }

  const lines = content
    .slice(startIdx + TABLE_START_MARKER.length, endIdx)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(
      (l) =>
        l.startsWith('|') &&
        !l.includes('Date (UTC)') &&
        !l.includes(':---'),
    );

  if (lines.length === 0) {
    console.log(
      'No CI runs recorded yet in docs/CI_RELIABILITY_LOG.md. Wait for scheduled GitHub Actions runs to populate data.',
    );
    return;
  }

  const runs = lines.map((line) => {
    const cols = line
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    return {
      dateUtc: cols[0],
      run: cols[1],
      trigger: cols[2],
      total: Number(cols[3]),
      passedFirstTry: Number(cols[4]),
      flaky: Number(cols[5]),
      failed: Number(cols[6]),
      skipped: Number(cols[7]),
      durationSec: parseFloat(cols[8].replace('s', '')),
      status: cols[9].replace(/\*/g, ''),
    };
  });

  const totalRuns = runs.length;
  const passedSuites = runs.filter((r) => r.status === 'PASS').length;
  const totalTests = runs.reduce((acc, r) => acc + r.total, 0);
  const totalFirstTry = runs.reduce((acc, r) => acc + r.passedFirstTry, 0);
  const totalFlaky = runs.reduce((acc, r) => acc + r.flaky, 0);
  const totalFailed = runs.reduce((acc, r) => acc + r.failed, 0);

  const durations = runs.map((r) => r.durationSec);
  const meanDuration =
    durations.reduce((acc, d) => acc + d, 0) / durations.length;
  const minDuration = Math.min(...durations);
  const maxDuration = Math.max(...durations);
  const medDuration = median(durations);

  const suitePassRate = ((passedSuites / totalRuns) * 100).toFixed(2);
  const firstTryRate =
    totalTests > 0 ? ((totalFirstTry / totalTests) * 100).toFixed(2) : '0.00';
  const flakyRate =
    totalTests > 0 ? ((totalFlaky / totalTests) * 100).toFixed(2) : '0.00';

  const summary = [
    `### Empirical Cloud CI Reliability Summary (${totalRuns} Runs: ${runs[0].dateUtc.slice(0, 10)} to ${runs[runs.length - 1].dateUtc.slice(0, 10)})`,
    '',
    '| Reliability Metric | Recorded Value |',
    '| :--- | :--- |',
    `| **Consecutive Cloud CI Runs** | \`${totalRuns}\` (\`ubuntu-latest\`) |`,
    `| **Total Test Case Executions** | \`${totalTests}\` |`,
    `| **Suite-Level Pass Rate** | **\`${suitePassRate}%\`** (\`${passedSuites} / ${totalRuns}\` green builds) |`,
    `| **First-Attempt Test Stability** | **\`${firstTryRate}%\`** (\`${totalFirstTry} / ${totalTests}\` passed without retry) |`,
    `| **Flaky Recovery Rate (Retry #1)** | \`${flakyRate}%\` (\`${totalFlaky}\` tests) |`,
    `| **Hard Failures** | \`${totalFailed}\` |`,
    `| **Wall-Clock Duration (Mean / Median)** | **\`${meanDuration.toFixed(1)}s\`** / \`${medDuration.toFixed(1)}s\` |`,
    `| **Wall-Clock Duration (Min – Max)** | \`${minDuration.toFixed(1)}s – ${maxDuration.toFixed(1)}s\` |`,
  ].join('\n');

  console.log(summary);
}

main();
