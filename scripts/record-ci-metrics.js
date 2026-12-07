const fs = require('fs');
const path = require('path');

function resolveSummaryJsonPath() {
  return process.env.CI_SUMMARY_JSON_PATH
    ? path.resolve(process.env.CI_SUMMARY_JSON_PATH)
    : path.resolve(__dirname, '../reports/summary.json');
}
const LOG_MD_PATH = path.resolve(__dirname, '../docs/CI_RELIABILITY_LOG.md');
const TABLE_START_MARKER = '<!-- CI_LOG_TABLE_START -->';
const TABLE_END_MARKER = '<!-- CI_LOG_TABLE_END -->';

const NETWORK_OUTAGE_PATTERN =
  /ERR_NAME_NOT_RESOLVED|ERR_CONNECTION_REFUSED|ERR_CONNECTION_TIMED_OUT|ERR_CONNECTION_RESET|ERR_INTERNET_DISCONNECTED|502 Bad Gateway|503 Service Unavailable|504 Gateway/i;
const SUT_APPLICATION_ERROR_PATTERN = /SUT_APPLICATION_ERROR/;

function formatUtcTimestamp(isoStr) {
  const date = isoStr ? new Date(isoStr) : new Date();
  return date.toISOString().replace('T', ' ').slice(0, 16);
}

function collectFailedMessages(suites, acc = []) {
  if (!Array.isArray(suites)) return acc;
  for (const suite of suites) {
    if (Array.isArray(suite.specs)) {
      for (const spec of suite.specs) {
        if (spec.ok === false && Array.isArray(spec.tests)) {
          for (const t of spec.tests) {
            if (Array.isArray(t.results)) {
              for (const r of t.results) {
                if (r.error && r.error.message) {
                  acc.push(String(r.error.message));
                }
              }
            }
          }
        }
      }
    }
    if (Array.isArray(suite.suites)) {
      collectFailedMessages(suite.suites, acc);
    }
  }
  return acc;
}

function buildMetricsRecord() {
  const summaryJsonPath = resolveSummaryJsonPath();
  const sutUnreachable = process.env.SUT_REACHABLE === 'false';

  if (sutUnreachable) {
    return {
      dateUtc: formatUtcTimestamp(),
      total: 0,
      expected: 0,
      flaky: 0,
      unexpected: 0,
      skipped: 0,
      durationSec: '0.0',
      status: 'FAIL',
      failureCategory: 'SUT Unreachable',
    };
  }

  if (!fs.existsSync(summaryJsonPath)) {
    return {
      dateUtc: formatUtcTimestamp(),
      total: 0,
      expected: 0,
      flaky: 0,
      unexpected: 0,
      skipped: 0,
      durationSec: '0.0',
      status: 'ERROR',
      failureCategory: 'Runner Error (No Summary)',
      missingSummary: true,
    };
  }

  const raw = JSON.parse(fs.readFileSync(summaryJsonPath, 'utf8'));
  const stats = raw.stats || {};

  const expected = Number(stats.expected || 0);
  const flaky = Number(stats.flaky || 0);
  const unexpected = Number(stats.unexpected || 0);
  const skipped = Number(stats.skipped || 0);
  const total = expected + flaky + unexpected + skipped;
  const durationSec = (Number(stats.duration || 0) / 1000).toFixed(1);
  const dateUtc = formatUtcTimestamp(stats.startTime);

  if (total === 0) {
    return {
      dateUtc,
      total: 0,
      expected: 0,
      flaky: 0,
      unexpected: 0,
      skipped: 0,
      durationSec,
      status: 'ERROR',
      failureCategory: 'Runner Error (0 Tests)',
    };
  }

  if (unexpected === 0) {
    return {
      dateUtc,
      total,
      expected,
      flaky,
      unexpected,
      skipped,
      durationSec,
      status: 'PASS',
      failureCategory: 'None',
    };
  }

  const failedMessages = collectFailedMessages(raw.suites);
  const allNetworkOutage =
    failedMessages.length > 0 &&
    failedMessages.every((m) => NETWORK_OUTAGE_PATTERN.test(m));
  const sutApplicationError =
    !allNetworkOutage &&
    failedMessages.length > 0 &&
    failedMessages.every(
      (m) =>
        NETWORK_OUTAGE_PATTERN.test(m) || SUT_APPLICATION_ERROR_PATTERN.test(m),
    ) &&
    failedMessages.some((m) => SUT_APPLICATION_ERROR_PATTERN.test(m));

  let failureCategory = 'Test Failure';
  if (allNetworkOutage) {
    failureCategory = 'SUT Unreachable';
  } else if (sutApplicationError) {
    failureCategory = 'SUT Application Error';
  }

  return {
    dateUtc,
    total,
    expected,
    flaky,
    unexpected,
    skipped,
    durationSec,
    status: 'FAIL',
    failureCategory,
  };
}

function main() {
  const appendLog = process.argv.includes('--append-log');
  const record = buildMetricsRecord();

  if (record.missingSummary && !appendLog && !process.env.GITHUB_STEP_SUMMARY) {
    console.error(`[ci-metrics] Summary file not found at ${resolveSummaryJsonPath()}`);
    process.exit(0);
  }

  const runNumber = process.env.GITHUB_RUN_NUMBER || 'local';
  const runId = process.env.GITHUB_RUN_ID || '';
  const serverUrl = process.env.GITHUB_SERVER_URL || 'https://github.com';
  const repo =
    process.env.GITHUB_REPOSITORY || 'rafkimustafa97/orangehrm-playwright-ts';
  const eventName = process.env.GITHUB_EVENT_NAME || 'local';
  const runUrl = runId ? `${serverUrl}/${repo}/actions/runs/${runId}` : '';
  const proofCell = runUrl ? `[Run #${runNumber}](${runUrl})` : 'Local';

  const stepSummaryMarkdown = [
    `### Playwright CI Telemetry (${record.status})`,
    '',
    '| Date (UTC) | Run | Trigger | Total | Passed (1st Try) | Flaky (Retried) | Failed | Skipped | Duration | Status | Failure Category |',
    '| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |',
    `| ${record.dateUtc} | #${runNumber} | \`${eventName}\` | ${record.total} | ${record.expected} | ${record.flaky} | ${record.unexpected} | ${record.skipped} | ${record.durationSec}s | **${record.status}** | ${record.failureCategory} |`,
    '',
  ].join('\n');

  console.log(stepSummaryMarkdown);

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `${stepSummaryMarkdown}\n`,
      'utf8',
    );
  }

  if (appendLog) {
    if (!fs.existsSync(LOG_MD_PATH)) {
      console.error(`[ci-metrics] Log file not found at ${LOG_MD_PATH}`);
      process.exit(1);
    }

    const logContent = fs.readFileSync(LOG_MD_PATH, 'utf8');
    const startIdx = logContent.indexOf(TABLE_START_MARKER);
    const endIdx = logContent.indexOf(TABLE_END_MARKER);

    if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
      console.error('[ci-metrics] Table markers missing in CI_RELIABILITY_LOG.md');
      process.exit(1);
    }

    if (runId && logContent.includes(`/actions/runs/${runId}`)) {
      console.log(`[ci-metrics] Run ID ${runId} already recorded; skipping duplicate.`);
      return;
    }

    const newRow = `| ${record.dateUtc} | #${runNumber} | \`${eventName}\` | ${record.total} | ${record.expected} | ${record.flaky} | ${record.unexpected} | ${record.skipped} | ${record.durationSec}s | **${record.status}** | ${record.failureCategory} | ${proofCell} |`;

    const tableBlock = logContent
      .slice(startIdx + TABLE_START_MARKER.length, endIdx)
      .trimEnd();

    const updatedTableBlock = `${tableBlock}\n${newRow}\n\n`;
    const updatedContent =
      logContent.slice(0, startIdx + TABLE_START_MARKER.length) +
      updatedTableBlock +
      logContent.slice(endIdx);

    fs.writeFileSync(LOG_MD_PATH, updatedContent, 'utf8');
    console.log(`[ci-metrics] Appended row (${record.status} / ${record.failureCategory}) to ${LOG_MD_PATH}`);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  buildMetricsRecord,
  collectFailedMessages,
};
