import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const readJson = (path) => {
  try {
    return JSON.parse(fs.readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
};
const eslint = readJson('eslint-report.json') ?? [];
const coverage = readJson('coverage/coverage-summary.json');
const tests = readJson('test-results.json');
const lintErrors = eslint.reduce((sum, item) => sum + (item.errorCount ?? 0), 0);
const lintWarnings = eslint.reduce((sum, item) => sum + (item.warningCount ?? 0), 0);
const lineCoverage = coverage?.total?.lines?.pct ?? 0;
const passedTests = tests?.numPassedTests ?? 0;
const failedTests = tests?.numFailedTests ?? 0;
const commitCount = Number(
  execFileSync('git', ['rev-list', '--count', '--since=7 days ago', 'HEAD'], {
    encoding: 'utf8',
  }).trim() || 0
);
const complexityWarnings = eslint.reduce(
  (sum, item) =>
    sum + (item.messages ?? []).filter((message) => message.ruleId === 'complexity').length,
  0
);
const pipelineSeconds = Number(process.env.PIPELINE_SECONDS ?? 0);

const metrics = [
  ['Ошибки ESLint', lintErrors, 'шт.'],
  ['Предупреждения ESLint', lintWarnings, 'шт.'],
  ['Покрытие строк тестами', lineCoverage, '%'],
  ['Пройдено тестов', passedTests, 'шт.'],
  ['Упавшие тесты', failedTests, 'шт.'],
  ['Замечания по цикломатической сложности', complexityWarnings, 'шт.'],
  ['Коммиты за последние 7 дней', commitCount, 'шт.'],
  ['Время выполнения этапа метрик', pipelineSeconds, 'сек.'],
];
const report = {
  collectedAt: new Date().toISOString(),
  metrics: Object.fromEntries(metrics.map(([name, value, unit]) => [name, { value, unit }])),
};
fs.mkdirSync('artifacts', { recursive: true });
fs.writeFileSync('artifacts/metrics.json', JSON.stringify(report, null, 2));
const markdown = [
  '## Метрики качества проекта',
  '',
  '| Метрика | Значение |',
  '|---|---:|',
  ...metrics.map(([name, value, unit]) => `| ${name} | ${value} ${unit} |`),
  '',
  `Дата сбора: ${report.collectedAt}`,
].join('\n');
fs.writeFileSync('artifacts/metrics.md', markdown);
if (process.env.GITHUB_STEP_SUMMARY)
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
console.log(markdown);
