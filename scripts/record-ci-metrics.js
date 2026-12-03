const fs = require('fs');
const path = require('path');

const SUMMARY_JSON_PATH = path.resolve(__dirname, '../reports/summary.json');
const LOG_MD_PATH = path.resolve(__dirname, '../docs/CI_RELIABILITY_LOG.md');
const TABLE_START_MARKER = '<!-- CI_LOG_TABLE_START -->';
const TABLE_END_MARKER = '<!-- CI_LOG_TABLE_END -->';

function formatUtcTimestamp(isoStr) {
  const date = isoStr ? new Date(isoStr) : new Date();
  return date.toISOString().replace('T', ' ').slice(0, 16);
}

function main() {
  const appendLog = process.argv.includes('--append-log');

  if (!fs.existsSync(SUMMARY_JSON_PATH)) {
    console.error(`[ci-metrics] Summary file not found at ${SUMMARY_JSON_PATH}`);
    process.exit(0);
  }

  const raw = JSON.parse(fs.readFileSync(SUMMARY_JSON_PATH, 'utf8'));
  const stats = raw.stats || {};

  const expected = Number(stats.expected || 0);
  const flaky = Number(stats.flaky || 0);
  const unexpected = Number(stats.unexpected || 0);
  const skipped = Number(stats.skipped || 0);
  const total = expected + flaky + unexpected + skipped;
  const durationSec = ((Number(stats.duration || 0)) / 1000).toFixed(1);
  const dateUtc = formatUtcTimestamp(stats.startTime);
  const status = total > 0 && unexpected === 0 ? 'PASS' : 'FAIL';

  const runNumber = process.env.GITHUB_RUN_NUMBER || 'local';
  const runId = process.env.GITHUB_RUN_ID || '';
  const serverUrl = process.env.GITHUB_SERVER_URL || 'https://github.com';
  const repo =
    process.env.GITHUB_REPOSITORY || 'rafkimustafa97/orangehrm-playwright-ts';
  const eventName = process.env.GITHUB_EVENT_NAME || 'local';
  const runUrl = runId
    ? `${serverUrl}/${repo}/actions/runs/${runId}`
    : '';
  const proofCell = runUrl ? `[Run #${runNumber}](${runUrl})` : `Local`;

  const stepSummaryMarkdown = [
    `### Playwright CI Telemetry (${status})`,
    '',
    '| Date (UTC) | Run | Trigger | Total | Passed (1st Try) | Flaky (Retried) | Failed | Skipped | Duration | Status |',
    '| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |',
    `| ${dateUtc} | #${runNumber} | \`${eventName}\` | ${total} | ${expected} | ${flaky} | ${unexpected} | ${skipped} | ${durationSec}s | **${status}** |`,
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

    const newRow = `| ${dateUtc} | #${runNumber} | \`${eventName}\` | ${total} | ${expected} | ${flaky} | ${unexpected} | ${skipped} | ${durationSec}s | **${status}** | ${proofCell} |`;

    if (runId && logContent.includes(`/actions/runs/${runId}`)) {
      console.log(`[ci-metrics] Run ID ${runId} already recorded; skipping duplicate.`);
      return;
    }

    const tableBlock = logContent
      .slice(startIdx + TABLE_START_MARKER.length, endIdx)
      .trimEnd();

    const updatedTableBlock = `${tableBlock}\n${newRow}\n\n`;
    const updatedContent =
      logContent.slice(0, startIdx + TABLE_START_MARKER.length) +
      updatedTableBlock +
      logContent.slice(endIdx);

    fs.writeFileSync(LOG_MD_PATH, updatedContent, 'utf8');
    console.log(`[ci-metrics] Appended row to ${LOG_MD_PATH}`);
  }
}

main();
