#!/usr/bin/env node

/**
 * Adapted-agent quality gate.
 *
 * Adapted agents are condensed Japanese rewrites of upstream roles. A rewrite
 * is allowed to be shorter than the upstream body, but it still has to carry a
 * real workflow and enough substance to be usable. This check enforces:
 *
 *   - source=upstream agents cannot stay as skeletons
 *   - adapted agents include "## Adapted 実務基準"
 *   - high-risk agents include "## 高リスク運用ガードレール"
 *   - adapted agents are not thin: they need "## 作業手順" and at least
 *     MIN_ADAPTED_LINES lines, unless listed in the ratchet backlog
 *
 * The backlog file is a ratchet, not a permanent exemption: a new thin agent
 * fails, and an entry that no longer needs the exemption also fails so it gets
 * removed. Generate the current backlog with `--report` or `--write-backlog`.
 */

'use strict';

const { existsSync, readFileSync, writeFileSync } = require('fs');
const { basename, join, relative, resolve } = require('path');

const { AGENT_CATEGORIES, listMarkdownFiles } = require('./lib/agent-stats');

const MIN_ADAPTED_LINES = 56;
const WORKFLOW_HEADING = '## 作業手順';
const DEFAULT_BACKLOG = 'scripts/adapted-depth-backlog.txt';

const HIGH_RISK_SPECIALIZED = new Set([
  'agentic-identity-trust.md',
  'automation-governance-architect.md',
  'blockchain-security-auditor.md',
  'compliance-auditor.md',
  'healthcare-customer-service.md',
  'healthcare-marketing-compliance.md',
  'legal-billing-time-tracking.md',
  'legal-client-intake.md',
  'legal-document-review.md',
  'loan-officer-assistant.md',
  'zk-steward.md',
]);

function usage(stream = console.log) {
  stream(
    [
      'Usage: node scripts/check-adapted-quality.js [options]',
      '',
      'Options:',
      '  --root <dir>       Repository root (default: current directory)',
      '  --backlog <file>   Ratchet backlog path (default: scripts/adapted-depth-backlog.txt)',
      '  --report           Print thin adapted agents and backlog state, then exit 0',
      '  --write-backlog    Rewrite the backlog with the current thin agents',
      '  --help             Show this help',
    ].join('\n')
  );
}

function parseArgs(argv) {
  const options = {
    root: process.cwd(),
    backlog: null,
    mode: 'check',
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case '--root':
        if (!argv[i + 1]) throw new Error('--root requires a value');
        options.root = resolve(argv[++i]);
        break;
      case '--backlog':
        if (!argv[i + 1]) throw new Error('--backlog requires a value');
        options.backlog = argv[++i];
        break;
      case '--report':
        options.mode = 'report';
        break;
      case '--write-backlog':
        options.mode = 'write-backlog';
        break;
      case '--help':
      case '-h':
        options.mode = 'help';
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }

  options.root = resolve(options.root);
  options.backlog = options.backlog
    ? resolve(options.root, options.backlog)
    : join(options.root, DEFAULT_BACKLOG);
  return options;
}

function parseFrontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  const out = {};
  for (const line of match[1].split('\n')) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    out[key] = value;
  }
  return out;
}

function loadBacklog(path) {
  if (!existsSync(path)) return [];
  return readFileSync(path, 'utf8')
    .split('\n')
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('#'));
}

function lineCount(text) {
  return (text.match(/\n/g) || []).length;
}

function isHighRisk(displayPath) {
  const dir = displayPath.split('/')[0];
  return dir === 'legal' || dir === 'finance' || dir === 'paid-media' || HIGH_RISK_SPECIALIZED.has(basename(displayPath));
}

function agentFiles(root) {
  return AGENT_CATEGORIES.flatMap(dir => {
    const full = join(root, dir);
    if (!existsSync(full)) return [];
    return listMarkdownFiles(full);
  });
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    usage(console.error);
    process.exit(1);
  }

  if (options.mode === 'help') {
    usage();
    return;
  }

  const backlog = new Set(loadBacklog(options.backlog));
  const thin = [];
  const issues = [];

  for (const file of agentFiles(options.root)) {
    const display = relative(options.root, file);
    const text = readFileSync(file, 'utf8');
    const fm = parseFrontmatter(text);

    if (isHighRisk(display) && !/^## 高リスク運用ガードレール$/m.test(text)) {
      issues.push(`${display}: high-risk agent must include "## 高リスク運用ガードレール"`);
    }

    if (fm.source !== 'upstream') continue;

    if (fm.translation_status === 'skeleton') {
      issues.push(`${display}: upstream skeleton agents are not allowed in the maintained main branch`);
      continue;
    }

    if (fm.translation_status !== 'adapted') continue;

    let problems = [];
    if (!/^## 作業手順\r?$/m.test(text)) {
      problems.push(`missing "${WORKFLOW_HEADING}"`);
    }
    const lines = lineCount(text);
    if (lines < MIN_ADAPTED_LINES) {
      problems.push(`${lines} lines (< ${MIN_ADAPTED_LINES})`);
    }

    if (problems.length > 0) {
      thin.push({ display, lines, problems });
      if (!backlog.has(display)) {
        issues.push(
          `${display}: adapted agent is too thin (${problems.join(', ')}); ` +
            `add a workflow and substance, or record it in ${DEFAULT_BACKLOG}`
        );
      }
    } else if (backlog.has(display)) {
      issues.push(
        `${display}: remove from ${DEFAULT_BACKLOG}; it now meets the ${MIN_ADAPTED_LINES}-line / ` +
          `${WORKFLOW_HEADING} bar`
      );
    }

    if (!/^## Adapted 実務基準$/m.test(text)) {
      issues.push(`${display}: adapted upstream agent must include "## Adapted 実務基準"`);
    }
  }

  const thinPaths = new Set(thin.map(row => row.display));
  for (const entry of backlog) {
    if (!thinPaths.has(entry)) {
      issues.push(
        `${entry}: stale ${DEFAULT_BACKLOG} entry; the file is missing, no longer adapted, ` +
          `or now meets the bar`
      );
    }
  }

  if (options.mode === 'write-backlog') {
    const rows = thin
      .slice()
      .sort((a, b) => a.display.localeCompare(b.display))
      .map(row => row.display);
    const header = [
      '# Adapted agents that are still below the quality bar.',
      '# Ratchet only: new adapted agents must include "## 作業手順" and be at least',
      `# ${MIN_ADAPTED_LINES} lines. Fix an entry, then remove it from this list.`,
      '# Generated by: node scripts/check-adapted-quality.js --write-backlog',
      '',
    ].join('\n');
    writeFileSync(options.backlog, `${header}${rows.join('\n')}\n`, 'utf8');
    console.log(`Wrote ${options.backlog}: ${rows.length} thin adapted agent(s).`);
    return;
  }

  if (options.mode === 'report') {
    console.log(`Thin adapted agents: ${thin.length}`);
    thin
      .slice()
      .sort((a, b) => a.lines - b.lines || a.display.localeCompare(b.display))
      .forEach(row => {
        const marker = backlog.has(row.display) ? 'BACKLOG' : 'NEW';
        console.log(`- [${marker}] ${row.display}: ${row.problems.join(', ')}`);
      });

    const stale = [...backlog].filter(entry => !thinPaths.has(entry));
    if (stale.length > 0) {
      console.log('');
      console.log(`Stale backlog entries: ${stale.length}`);
      stale.forEach(entry => console.log(`- [STALE] ${entry}`));
    }
    return;
  }

  if (issues.length > 0) {
    console.error('Adapted quality check failed:');
    for (const issue of issues) console.error(`- ${issue}`);
    process.exit(1);
  }

  console.log(
    `Adapted quality check passed: ${thin.length} backlogged thin agent(s), ` +
      `no new thin agents outside ${DEFAULT_BACKLOG}.`
  );
}

try {
  main();
} catch (error) {
  console.error(`check-adapted-quality: ${error.message}`);
  process.exit(1);
}
