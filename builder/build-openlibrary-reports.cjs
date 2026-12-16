// Rebuild from a sibling Scenarios checkout with Node 22.12+ and marked 17.
// node builder/build-openlibrary-reports.cjs [path/to/Scenarios] [study IDs...]
// To leave the other reports (including site-specific edits) and presets intact:
// node builder/build-openlibrary-reports.cjs ../Scenarios handoff catalog-retries uncertainty
// Serve the generated reports, chart assets and Quick Start presets together.
const { copyFileSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { marked } = require('marked');

const root = process.argv[2] || resolve(__dirname, '../../Scenarios');
const cases = {
  'team-size': 'case_1_team_size',
  'division-of-labor': 'case_2_division_of_labor',
  'consistency': 'case_3_repeatability', // Keep the original Explore URL.
  'handoff': 'case_4_handoff',
  'service-recovery': 'case_5_recovery',
  'catalog-retries': 'case_6_duplicate_tickets',
  'uncertainty': 'case_7_evidence_checks',
};

// Only these studies have charts and per-run CSVs prepared for the static site.
const charts = {
  handoff: 'Compare completion times in all three pairs',
  'catalog-retries': 'Compare token use across nine runs',
  'uncertainty': 'Compare the three checks in Group B'
};

// Allow only these local figures in the introduction. Keep repository
// links, arbitrary images and executable HTML out of the public page.
const workflows = { 'catalog-retries': ['group-b.svg', 'proposed.svg'] };

function render(markdown, id) {
  return marked.parse(markdown, {
    async: false,
    walkTokens(token) {
      if (token.type === 'image' && workflows[id]?.includes(token.href)) {
        token.href = 'assets/openlibrary/' + id + '/' + token.href;
        return;
      }
      if (['html', 'link', 'image'].includes(token.type)) {
        throw new Error('Unexpected markup in report body: ' + token.raw);
      }
    },
  }).trim();
}

function report(id, folder) {
  const path = resolve(root, 'openlibrary_sampled/reports', folder, 'README.md');
  const source = readFileSync(path, 'utf8').replace(/\r\n/g, '\n').trim();
  const [intro, ...sections] = source.split(/^## /m);
  const [breadcrumb, heading, ...paragraphs] = intro.trim().split(/\n\n+/);
  if (!breadcrumb.startsWith('[Open Library]') || !heading.startsWith('# ') || !sections.length) {
    throw new Error('Unexpected report structure in ' + path);
  }
  const title = id === 'service-recovery'
    ? 'Can agents safely resume work after a service outage?'
    : heading.slice(2);
  const label = breadcrumb.replace(/^\[Open Library\]\([^)]+\)/, 'Open Library');
  const introHtml = render(paragraphs.join('\n\n'), id);
  const body = [workflows[id] ? `<div class="case-workflows">\n${introHtml}\n</div>` : introHtml];
  for (const section of sections) {
    const [question, ...content] = section.trim().split('\n');
    const html = render(content.join('\n'));
    let chart = '';
    if (body.length === 1 && charts[id]) {
      const dir = resolve(__dirname, '../assets/openlibrary', id);
      mkdirSync(dir, {recursive: true});
      for (const file of ['figure.svg', 'runs.csv', ...(workflows[id] || [])]) {
        copyFileSync(resolve(root, 'openlibrary_sampled/reports', folder, file), resolve(dir, file));
      }
      const url = 'assets/openlibrary/' + id;
      chart = `
<details class="case-measurements">
<summary>${charts[id]}</summary>
<a href="${url}/figure.svg" target="_blank" rel="noopener"><img src="${url}/figure.svg" alt="${charts[id]} (full size)" loading="lazy"></a>
<a href="${url}/runs.csv" download="${id}-runs.csv">Download run data (CSV)</a>
</details>`;
    }
    body.push(`<section>\n${render('## ' + question)}\n<div>\n${html}${chart}\n</div>\n</section>`);
  }
  // Keep generated HTML readable in diffs without interpolating report text.
  const html = body.join('\n').replace(/(\\|`|\$\{)/g, '\\$1');
  return `  '${id}': {
    scenario: 'Open Library',
    label: ${JSON.stringify(label)},
    title: ${JSON.stringify(title)},
    report: \`
${html}
\`
  }`;
}

const output = resolve(__dirname, 'openlibrary-reports.js');
const requested = process.argv.slice(3);
for (const id of requested) {
  if (!Object.hasOwn(cases, id)) throw new Error('Unknown study: ' + id);
}
const selected = new Set(requested.length ? requested : Object.keys(cases));
const retained = new Map();
if (requested.length) {
  // Keep unselected report blocks verbatim. Do not evaluate the generated JS.
  const existing = readFileSync(output, 'utf8');
  for (const match of existing.matchAll(/^  '([a-z-]+)': \{\n[\s\S]*?^  \}(?=,?$)/gm)) {
    retained.set(match[1], match[0]);
  }
}
const reports = Object.entries(cases).map(([id, folder]) => {
  if (selected.has(id)) return report(id, folder);
  if (!retained.has(id)) throw new Error('Missing report. Include this study in the build: ' + id);
  return retained.get(id);
});
require('./build-case-templates.cjs')(root, cases, selected);
writeFileSync(output,
  '// Generated by build-openlibrary-reports.cjs from Scenarios.\n' +
  'const openLibraryReports = {\n' + reports.join(',\n') + '\n};\n');
