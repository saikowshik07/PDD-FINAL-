const fs = require('node:fs');
const path = require('node:path');
const { DATA_DIR, REPORTS_DIR, createRecord, loadSuiteResults } = require('../utils/resultStore');
const { writeSuiteWorkbook } = require('./excelReporter');

const suites = {
  selenium: { label: 'Selenium', file: 'Selenium_Report.xlsx' },
  appium: { label: 'Android Appium', file: 'Appium_Report.xlsx', progress: 'appium-progress.jsonl' }
};

async function main() {
  const key = process.argv[2];
  if (!Object.hasOwn(suites, key)) throw new Error('Expected selenium or appium');
  const suite = suites[key];
  const workbookPath = path.join(REPORTS_DIR, suite.file);
  const saved = loadSuiteResults(key);
  const progressPath = suite.progress && path.join(DATA_DIR, suite.progress);
  const hasProgress = progressPath && fs.existsSync(progressPath);

  if (fs.existsSync(workbookPath) && !saved?.meta?.fallback) return;

  const rows = saved?.meta?.fallback ? [] : (saved?.results ?? []);
  if (!rows.length && hasProgress) {
    const lines = fs.readFileSync(progressPath, 'utf8').split('\n').filter(Boolean);
    lines.forEach((line, index) => {
      try {
        rows.push(JSON.parse(line));
      } catch (error) {
        if (index !== lines.length - 1) throw error;
        // A job interruption can leave the last line partially written.
      }
    });
  }

  if (!saved?.results?.length || saved.meta?.fallback) {
    rows.push(createRecord({
      id: 'RUN-STATUS',
      module: 'Workflow',
      description: 'Suite completion',
      expectedResult: 'The runner saves the completed test inventory',
      actualResult: rows.length
        ? 'The suite ended before completing. This workbook contains the recorded cases only.'
        : 'The runner did not produce test results. See the workflow log for the setup or execution failure.',
      status: 'Failed',
      executionTimeMs: 0
    }));
  }

  await writeSuiteWorkbook(suite.file, `SignVision AI — ${suite.label} Excel Report`, 'Test Results', rows);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
