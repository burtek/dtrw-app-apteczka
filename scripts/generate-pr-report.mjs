import fs from 'node:fs';
import path from 'node:path';

import { loadConfigFromFile } from 'vite';


const COVERAGE_DIR = path.resolve('coverage');
const JUNIT_PATH = path.join(COVERAGE_DIR, 'junit.xml');
const MARKER = '<!-- monorepo-test-coverage-report -->';

const loaded = await loadConfigFromFile({ command: 'serve', mode: 'test' }, 'vitest.config.ci.mts');
const thresholds = loaded?.config?.test?.coverage?.thresholds ?? {};

const CONFIG = {
  detailedTestResults: false
}

/**
 * @param {string} pkg
 * @param {'statements' | 'functions' | 'branches' | 'lines'} category
 */
function getThresholdFor(pkg, category) {
  // TODO: handle custom thresholds per file/package
  return typeof thresholds[category] === 'number' ? thresholds[category] : null;
}

/**
 * @param {number} pct
 * @param {number|null} threshold
 */
function getIcon(pct, threshold) {
  if (threshold === null) return '🔵';
  return pct >= threshold ? '🟢' : '🔴';
}

// --- 1. Parse JUnit XML ---
function parseJUnit(/** @type {string} */ xmlPath) {
  if (!fs.existsSync(xmlPath)) return new Map();
  const xml = fs.readFileSync(xmlPath, 'utf8');
  const byPkg = new Map();

  // Match each <testsuite ...>...</testsuite>
  const suiteRegex = /<testsuite\b([^>]*)>([\s\S]*?)<\/testsuite>/g;
  let suiteMatch;

  while ((suiteMatch = suiteRegex.exec(xml)) !== null) {
    const attrs = suiteMatch[1];
    const body = suiteMatch[2];
    const nameMatch = attrs.match(/\bname="([^"]+)"/);
    const fileMatch = attrs.match(/\bfile="([^"]+)"/);
    const rawPath = fileMatch?.[1] || nameMatch?.[1] || '';

    // Detect package name from "packages/<pkg>/..."
    const pkgMatch = rawPath.match(/(?:^|[\\/])packages[\\/]([^\\/]+)/);
    const pkg = pkgMatch ? pkgMatch[1] : 'root';

    if (!byPkg.has(pkg)) {
      byPkg.set(pkg, { total: 0, passed: 0, failed: 0, skipped: 0, todo: 0, cases: [] });
    }
    const entry = byPkg.get(pkg);

    // Match individual <testcase ...>...</testcase> or self-closing <testcase .../>
    const caseRegex = /<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g;
    let caseMatch;

    while ((caseMatch = caseRegex.exec(body)) !== null) {
      const cAttrs = caseMatch[1];
      const cBody = caseMatch[2] || '';
      const cName = cAttrs.match(/\bname="([^"]+)"/)?.[1] || 'unnamed test';
      const cClass = cAttrs.match(/\bclassname="([^"]+)"/)?.[1] || '';

      entry.total++;
      if (/<failure\b|<error\b/.test(cBody)) {
        entry.failed++;
        const msg = cBody.match(/<(?:failure|error)[^>]*>([\s\S]*?)<\/(?:failure|error)>/)?.[1]?.trim() || '';
        entry.cases.push(`- ❌ **${cClass ? `${cClass} > ` : ''}${cName}**${msg ? `\n  \`\`\`\n  ${msg.slice(0, 500)}\n  \`\`\`` : ''}`);
      } else if (/<skipped\b/.test(cBody)) {
        // Vitest marks todo tests with type="todo" or message="todo" on <skipped>
        if (/type="todo"|message="todo"/i.test(cBody)) {
          entry.todo++;
          entry.cases.push(`- 📝 ${cClass ? `${cClass} > ` : ''}${cName} *(todo)*`);
        } else {
          entry.skipped++;
          entry.cases.push(`- ⏭️ ${cClass ? `${cClass} > ` : ''}${cName} *(skipped)*`);
        }
      } else {
        entry.passed++;
        entry.cases.push(`- ✅ ${cClass ? `${cClass} > ` : ''}${cName}`);
      }
    }
  }

  return byPkg;
}

// --- 2. Parse Per-Package Coverage Summaries ---
function parseCoverage() {
  if (!fs.existsSync(COVERAGE_DIR)) return new Map();
  const files = fs.readdirSync(COVERAGE_DIR);
  const byPkg = new Map();

  for (const file of files) {
    const match = file.match(/^coverage-summary-(.+)\.json$/);
    if (!match) continue;
    const pkg = match[1];
    const data = JSON.parse(fs.readFileSync(path.join(COVERAGE_DIR, file), 'utf8'));
    byPkg.set(pkg, data);
  }

  return byPkg;
}

// --- 3. Render Markdown ---
const testResults = parseJUnit(JUNIT_PATH);
const coverageResults = parseCoverage();
const allPackages = Array.from(new Set([...testResults.keys(), ...coverageResults.keys()])).sort();

const lines = [MARKER, '## Test results summary'];

for (const pkg of allPackages) {
  const t = testResults.get(pkg) || { total: 0, passed: 0, failed: 0, skipped: 0, todo: 0, cases: [] };
  const summaryLines = [
    `✅ Passing: ${t.passed}/${t.total}`,
    `❌ Failing: ${t.failed}`,
    ...(t.skipped > 0 ? [`⏭️ Skipped: ${t.skipped}`] : []),
    ...(t.todo > 0 ? [`📝 TODO: ${t.todo}`] : []),
  ].map((line, i, arr) => (i < arr.length - 1 ? `${line}  ` : line));

  lines.push(
    `### ${pkg}`,
    ...summaryLines,
    '');
  if (CONFIG.detailedTestResults) {
    lines.push(
      '<details><summary>Test results</summary>',
      '',
      t.cases.length ? t.cases.join('\n') : '_No test cases recorded._',
      '',
      '</details>',
      ''
    );
  }
}

lines.push('## Coverage summary');

for (const pkg of allPackages) {
  const cov = coverageResults.get(pkg);
  if (!cov) continue;

  const { total, ...fileEntries } = cov;
  const categories = /** @type {const} */(['lines', 'statements', 'functions', 'branches']);

  lines.push(
    `### ${pkg}`,
    '| Status | Category | Covered / Total (%) |',
    '| :---: | :--- | :--- |'
  );

  for (const cat of categories) {
    const m = total[cat];
    const target = getThresholdFor(pkg, cat);
    const label = cat.charAt(0).toUpperCase() + cat.slice(1);
    const targetText = target !== null ? ` (target: ${target}%)` : '';
    lines.push(`| ${getIcon(m.pct, target)} | ${label} | ${m.covered}/${m.total} (${m.pct}%)${targetText} |`);
  }

  lines.push(
    '',
    '<details><summary>File coverage</summary>',
    '',
    '| File | Lines | Statements | Functions | Branches |',
    '| :--- | :--- | :--- | :--- | :--- |'
  );

  for (const [absPath, m] of Object.entries(fileEntries)) {
    const relPath = path.relative(process.cwd(), absPath).replace(/\\/g, '/');

    const lineIcon = getIcon(m.lines.pct, getThresholdFor(pkg, 'lines'));
    const stmtIcon = getIcon(m.statements.pct, getThresholdFor(pkg, 'statements'));
    const fnIcon = getIcon(m.functions.pct, getThresholdFor(pkg, 'functions'));
    const branchIcon = getIcon(m.branches.pct, getThresholdFor(pkg, 'branches'));

    lines.push(
      `| \`${relPath}\` | ${lineIcon} ${m.lines.pct}% (${m.lines.covered}/${m.lines.total}) | ${stmtIcon} ${m.statements.pct}% | ${fnIcon} ${m.functions.pct}% | ${branchIcon} ${m.branches.pct}% |`
    );
  }

  lines.push('', '</details>', '');
}

const output = lines.join('\n');
fs.writeFileSync(path.join(COVERAGE_DIR, 'pr-comment.md'), output);
