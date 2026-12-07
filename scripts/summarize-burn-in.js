const fs = require('fs');
const path = require('path');

function resolveLogMdPath() {
  return process.env.CI_RELIABILITY_LOG_PATH
    ? path.resolve(process.env.CI_RELIABILITY_LOG_PATH)
    : path.resolve(__dirname, '../docs/CI_RELIABILITY_LOG.md');
}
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
  const logMdPath = resolveLogMdPath();
  if (!fs.existsSync(logMdPath)) {
    console.error(`Log file not found: ${logMdPath}`);
    process.exit(1);
  }

  const content = fs.readFileSync(logMdPath, 'utf8');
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
      failureCategory: cols[10] || 'None',
    };
  });

  const totalRuns = runs.length;
  const passedSuitesAll = runs.filter((r) => r.status === 'PASS').length;
  const reachableRuns = runs.filter(
    (r) => r.failureCategory !== 'SUT Unreachable',
  );
  const passedSuitesReachable = reachableRuns.filter(
    (r) => r.status === 'PASS',
  ).length;
  const sutUnreachableCount = totalRuns - reachableRuns.length;
  const sutAppErrorCount = runs.filter(
    (r) => r.failureCategory === 'SUT Application Error',
  ).length;
  const nonSutFailureRuns = runs.filter(
    (r) =>
      r.failureCategory !== 'SUT Unreachable' &&
      r.failureCategory !== 'SUT Application Error',
  );
  const passedSuitesNonSut = nonSutFailureRuns.filter(
    (r) => r.status === 'PASS',
  ).length;
  const runnerErrorCount = runs.filter((r) =>
    r.failureCategory.startsWith('Runner Error'),
  ).length;
  const testFailureCount = runs.filter(
    (r) => r.failureCategory === 'Test Failure',
  ).length;

  const totalExecutedTests = reachableRuns.reduce(
    (acc, r) => acc + Math.max(0, r.total - r.skipped),
    0,
  );
  const totalSkipped = reachableRuns.reduce((acc, r) => acc + r.skipped, 0);
  const totalFirstTry = reachableRuns.reduce(
    (acc, r) => acc + r.passedFirstTry,
    0,
  );
  const totalFlaky = reachableRuns.reduce((acc, r) => acc + r.flaky, 0);
  const totalFailed = reachableRuns.reduce((acc, r) => acc + r.failed, 0);

  const validDurations = reachableRuns
    .filter((r) => r.total > 0)
    .map((r) => r.durationSec);
  const meanDuration =
    validDurations.length > 0
      ? validDurations.reduce((acc, d) => acc + d, 0) / validDurations.length
      : 0;
  const minDuration =
    validDurations.length > 0 ? Math.min(...validDurations) : 0;
  const maxDuration =
    validDurations.length > 0 ? Math.max(...validDurations) : 0;
  const medDuration = median(validDurations);

  const overallPassRate = ((passedSuitesAll / totalRuns) * 100).toFixed(2);
  const reachablePassRate =
    reachableRuns.length > 0
      ? ((passedSuitesReachable / reachableRuns.length) * 100).toFixed(2)
      : '0.00';
  const nonSutPassRate =
    nonSutFailureRuns.length > 0
      ? ((passedSuitesNonSut / nonSutFailureRuns.length) * 100).toFixed(2)
      : '0.00';
  const firstTryRate =
    totalExecutedTests > 0
      ? ((totalFirstTry / totalExecutedTests) * 100).toFixed(2)
      : '0.00';
  const flakyRate =
    totalExecutedTests > 0
      ? ((totalFlaky / totalExecutedTests) * 100).toFixed(2)
      : '0.00';

  const summary = [
    `### Empirical Cloud CI Reliability Summary (${totalRuns} Runs: ${runs[0].dateUtc.slice(0, 10)} to ${runs[runs.length - 1].dateUtc.slice(0, 10)})`,
    '',
    '| Reliability Metric | Recorded Value |',
    '| :--- | :--- |',
    `| **Total Scheduled / Dispatched CI Runs** | \`${totalRuns}\` (\`ubuntu-latest\`) |`,
    `| **Overall Suite Pass Rate (All Runs)** | **\`${overallPassRate}%\`** (\`${passedSuitesAll} / ${totalRuns}\` green builds) |`,
    `| **Suite Pass Rate (When SUT Reachable)** | **\`${reachablePassRate}%\`** (\`${passedSuitesReachable} / ${reachableRuns.length}\` reachable builds) |`,
    `| **Suite Pass Rate (excluding SUT-side failures: Unreachable + Application Error)** | **\`${nonSutPassRate}%\`** (\`${passedSuitesNonSut} / ${nonSutFailureRuns.length}\` builds) |`,
    `| **Total Test Entries Executed (Reachable)** | \`${totalExecutedTests}\` |`,
    `| **First-Attempt Test Stability** | **\`${firstTryRate}%\`** (\`${totalFirstTry} / ${totalExecutedTests}\` passed on attempt #1) |`,
    `| **Flaky Recovery Rate (Retry #1)** | \`${flakyRate}%\` (\`${totalFlaky}\` entries) |`,
    `| **Skipped (not counted as failures)** | \`${totalSkipped}\` entries |`,
    `| **Hard Test Failures** | \`${totalFailed}\` entries (\`${testFailureCount}\` runs) |`,
    `| **Infrastructure / SUT Outages** | \`${sutUnreachableCount}\` SUT Unreachable, \`${sutAppErrorCount}\` SUT Application Error, \`${runnerErrorCount}\` Runner Error |`,
    `| **Wall-Clock Duration (Mean / Median)** | **\`${meanDuration.toFixed(1)}s\`** / \`${medDuration.toFixed(1)}s\` |`,
    `| **Wall-Clock Duration (Min – Max)** | \`${minDuration.toFixed(1)}s – ${maxDuration.toFixed(1)}s\` |`,
  ].join('\n');

  console.log(summary);
}

main();
