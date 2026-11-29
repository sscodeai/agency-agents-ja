#!/usr/bin/env node

/**
 * Upstream content drift lock.
 *
 * `check-upstream-parity.js` proves that every upstream agent path exists
 * locally. It cannot prove that the Japanese adaptation was reviewed against
 * the upstream body that currently sits at that path. This script closes that
 * gap by recording the upstream blob SHA each local adaptation was reviewed
 * against.
 *
 * The lock file has two buckets:
 *   reviewed - the adaptation has been checked against this upstream blob.
 *              A new upstream blob fails the check until the path is reviewed.
 *   pending  - legacy drift found while bootstrapping the lock. The recorded
 *              blob is the one observed at bootstrap time; any *new* upstream
 *              change still fails the check until the path is reviewed.
 *
 * Usage:
 *   node scripts/check-upstream-content.js                 # check blobs
 *   node scripts/check-upstream-content.js --local         # lock completeness only (no upstream ref)
 *   node scripts/check-upstream-content.js --report        # list the pending review queue
 *   node scripts/check-upstream-content.js --bootstrap     # rebuild the lock from git history
 *   node scripts/check-upstream-content.js --write         # add new agents at the current blob
 *   node scripts/check-upstream-content.js --accept <path> # mark one pending path reviewed
 *   node scripts/check-upstream-content.js --accept-all    # mark every pending path reviewed
 */

'use strict';

const { execFileSync } = require('child_process');
const { existsSync, readFileSync, writeFileSync } = require('fs');
const { join, relative, resolve } = require('path');

const { AGENT_CATEGORIES, listMarkdownFiles, parseFrontmatter } = require('./lib/agent-stats');

const DEFAULT_REF = 'upstream/main';
const DEFAULT_LOCK = 'upstream-content-lock.json';

function usage(stream = console.log) {
  const lines = [
    'Usage: node scripts/check-upstream-content.js [options]',
    '',
    'Options:',
    '  --check            Verify every local upstream_path against the lock (default)',
    '  --local            Verify lock completeness without reading the upstream ref',
    '  --report           Print the pending upstream review queue and exit 0',
    '  --bootstrap        Rebuild the lock, classifying legacy drift as pending',
    '  --write            Add new local agents to the lock as reviewed',
    '  --accept <path>    Mark one pending upstream_path as reviewed (repeatable)',
    '  --accept-all       Mark every pending upstream_path as reviewed',
    '  --ref <ref>        Upstream git ref (default: upstream/main)',
    '  --lock <file>      Lock file path (default: upstream-content-lock.json)',
    '  --root <dir>       Repository root (default: current directory)',
    '  --help             Show this help',
  ];
  stream(lines.join('\n'));
}

function parseArgs(argv) {
  const options = {
    mode: 'check',
    ref: DEFAULT_REF,
    lock: null,
    root: process.cwd(),
    accepts: [],
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case '--check':
        options.mode = 'check';
        break;
      case '--local':
        options.mode = 'local';
        break;
      case '--report':
        options.mode = 'report';
        break;
      case '--bootstrap':
        options.mode = 'bootstrap';
        break;
      case '--write':
        options.mode = 'write';
        break;
      case '--accept':
        if (!argv[i + 1]) throw new Error('--accept requires an upstream_path');
        options.accepts.push(argv[++i]);
        break;
      case '--accept-all':
        options.accepts.push('*');
        break;
      case '--ref':
        if (!argv[i + 1]) throw new Error('--ref requires a value');
        options.ref = argv[++i];
        break;
      case '--lock':
        if (!argv[i + 1]) throw new Error('--lock requires a value');
        options.lock = argv[++i];
        break;
      case '--root':
        if (!argv[i + 1]) throw new Error('--root requires a value');
        options.root = resolve(argv[++i]);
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
  options.lock = options.lock ? resolve(options.root, options.lock) : join(options.root, DEFAULT_LOCK);
  return options;
}

function git(root, args) {
  return execFileSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function localAgents(root) {
  const agents = new Map();
  for (const dir of AGENT_CATEGORIES) {
    const full = join(root, dir);
    if (!existsSync(full)) continue;
    for (const file of listMarkdownFiles(full)) {
      const fm = parseFrontmatter(file);
      if (fm.source !== 'upstream' || !fm.upstream_path) continue;
      const upstreamPath = fm.upstream_path;
      if (agents.has(upstreamPath)) {
        throw new Error(`Duplicate upstream_path ${upstreamPath}: ${agents.get(upstreamPath).file} and ${file}`);
      }
      agents.set(upstreamPath, {
        file,
        display: relative(root, file),
        status: fm.translation_status || '',
      });
    }
  }
  return agents;
}

function upstreamBlobs(root, ref) {
  const output = git(root, ['ls-tree', '-r', ref]);
  const blobs = new Map();
  for (const line of output.split('\n')) {
    if (!line) continue;
    const match = line.match(/^\d+ blob ([0-9a-f]+)\t(.+)$/);
    if (!match) continue;
    blobs.set(match[2], match[1]);
  }
  return blobs;
}

function refExists(root, ref) {
  try {
    git(root, ['rev-parse', '--verify', `${ref}^{commit}`]);
    return true;
  } catch {
    return false;
  }
}

function missingRef(options) {
  console.error(`Could not read upstream ref: ${options.ref}`);
  console.error('Fetch the upstream repository first, for example:');
  console.error('  git remote add upstream https://github.com/msitarzewski/agency-agents.git');
  console.error('  git fetch upstream main');
  process.exit(2);
}

function loadLock(lockPath) {
  if (!existsSync(lockPath)) {
    return { baseline: '', locked_at: '', reviewed: {}, pending: {} };
  }
  const parsed = JSON.parse(readFileSync(lockPath, 'utf8'));
  return {
    baseline: parsed.baseline || '',
    locked_at: parsed.locked_at || '',
    reviewed: parsed.reviewed || {},
    pending: parsed.pending || {},
  };
}

function sortedObject(object) {
  const sorted = {};
  for (const key of Object.keys(object).sort()) sorted[key] = object[key];
  return sorted;
}

function saveLock(lockPath, lock) {
  const output = {
    baseline: lock.baseline,
    locked_at: lock.locked_at,
    note:
      'Upstream blob SHA each local upstream_path was reviewed against. ' +
      '`pending` is the legacy review queue: a new upstream blob for a pending path also fails the check.',
    reviewed: sortedObject(lock.reviewed),
    pending: sortedObject(lock.pending),
  };
  writeFileSync(lockPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
}

function ensureCoverage(agents, lock) {
  const issues = [];
  const known = new Set([...Object.keys(lock.reviewed), ...Object.keys(lock.pending)]);

  for (const [upstreamPath, agent] of agents) {
    if (!known.has(upstreamPath)) {
      issues.push(`${agent.display}: no upstream content lock entry for ${upstreamPath}`);
    }
    if (lock.reviewed[upstreamPath] && lock.pending[upstreamPath]) {
      issues.push(`${upstreamPath}: appears in both reviewed and pending`);
    }
  }

  for (const upstreamPath of known) {
    if (!agents.has(upstreamPath)) {
      issues.push(`${upstreamPath}: lock entry has no local source=upstream agent`);
    }
  }

  return issues;
}

function compareBlobs(options, agents, lock) {
  const issues = ensureCoverage(agents, lock);
  const blobs = upstreamBlobs(options.root, options.ref);

  for (const [upstreamPath, agent] of agents) {
    const current = blobs.get(upstreamPath);
    if (!current) {
      issues.push(`${agent.display}: ${upstreamPath} is missing from ${options.ref}`);
      continue;
    }

    const reviewed = lock.reviewed[upstreamPath];
    const pending = lock.pending[upstreamPath];

    if (reviewed) {
      if (reviewed !== current) {
        issues.push(
          `${agent.display}: upstream body changed (${reviewed.slice(0, 12)} -> ${current.slice(0, 12)}); ` +
            `review it, then run --accept ${upstreamPath}`
        );
      }
    } else if (pending) {
      if (pending !== current) {
        issues.push(
          `${agent.display}: pending path changed upstream (${pending.slice(0, 12)} -> ${current.slice(0, 12)}); ` +
            `review it, then run --accept ${upstreamPath}`
        );
      }
    }
  }

  return issues;
}

function bootstrap(options, agents) {
  const blobs = upstreamBlobs(options.root, options.ref);
  const baseline = git(options.root, ['rev-parse', options.ref]);
  const reviewed = {};
  const pending = {};

  for (const [upstreamPath, agent] of agents) {
    const current = blobs.get(upstreamPath);
    if (!current) continue;

    const localTs = Number(
      git(options.root, ['log', '-1', '--format=%ct', '--', agent.display]) || Math.floor(Date.now() / 1000)
    );
    let reviewedBlob = null;
    try {
      const commit = git(options.root, [
        'log',
        '-1',
        '--format=%H',
        `--before=${localTs + 1}`,
        options.ref,
        '--',
        upstreamPath,
      ]);
      if (commit) reviewedBlob = git(options.root, ['rev-parse', `${commit}:${upstreamPath}`]);
    } catch {
      reviewedBlob = null;
    }

    if (reviewedBlob === current) reviewed[upstreamPath] = current;
    else pending[upstreamPath] = current;
  }

  return {
    baseline,
    locked_at: new Date().toISOString().slice(0, 10),
    reviewed,
    pending,
  };
}

function writeNewEntries(options, agents, lock) {
  const blobs = upstreamBlobs(options.root, options.ref);
  const known = new Set([...Object.keys(lock.reviewed), ...Object.keys(lock.pending)]);
  let added = 0;
  let removed = 0;

  for (const [upstreamPath, agent] of agents) {
    if (known.has(upstreamPath)) continue;
    const current = blobs.get(upstreamPath);
    if (!current) {
      console.error(`${agent.display}: ${upstreamPath} is missing from ${options.ref}`);
      continue;
    }
    lock.reviewed[upstreamPath] = current;
    added++;
  }

  for (const upstreamPath of [...Object.keys(lock.reviewed), ...Object.keys(lock.pending)]) {
    if (agents.has(upstreamPath)) continue;
    delete lock.reviewed[upstreamPath];
    delete lock.pending[upstreamPath];
    removed++;
  }

  lock.baseline = git(options.root, ['rev-parse', options.ref]);
  lock.locked_at = new Date().toISOString().slice(0, 10);
  return { added, removed };
}

function acceptPaths(options, agents, lock) {
  const blobs = upstreamBlobs(options.root, options.ref);
  const requested = options.accepts.includes('*')
    ? Object.keys(lock.pending)
    : options.accepts;
  const accepted = [];

  for (const upstreamPath of requested) {
    if (!agents.has(upstreamPath)) {
      throw new Error(`${upstreamPath}: not a local source=upstream agent`);
    }
    if (!lock.pending[upstreamPath] && !lock.reviewed[upstreamPath]) {
      throw new Error(`${upstreamPath}: not in the content lock`);
    }
    const current = blobs.get(upstreamPath);
    if (!current) throw new Error(`${upstreamPath}: missing from ${options.ref}`);
    lock.reviewed[upstreamPath] = current;
    delete lock.pending[upstreamPath];
    accepted.push(upstreamPath);
  }

  lock.baseline = git(options.root, ['rev-parse', options.ref]);
  lock.locked_at = new Date().toISOString().slice(0, 10);
  return accepted;
}

function report(options, agents, lock) {
  const blobs = upstreamBlobs(options.root, options.ref);
  const rows = [];

  for (const upstreamPath of Object.keys(lock.pending).sort()) {
    const agent = agents.get(upstreamPath);
    if (!agent) continue;
    let upstreamDate = '';
    let upstreamHash = '';
    try {
      const line = git(options.root, ['log', '-1', '--format=%h %cs', options.ref, '--', upstreamPath]);
      [upstreamHash, upstreamDate] = line.split(' ');
    } catch {
      // Keep the row even if history is shallow.
    }
    let localDate = '';
    try {
      localDate = git(options.root, ['log', '-1', '--format=%cs', '--', agent.display]);
    } catch {
      localDate = '';
    }
    const current = blobs.get(upstreamPath);
    rows.push({
      upstreamPath,
      display: agent.display,
      upstreamDate,
      localDate,
      changed: current !== lock.pending[upstreamPath],
    });
  }

  rows.sort((a, b) => (b.upstreamDate || '').localeCompare(a.upstreamDate || '') || a.upstreamPath.localeCompare(b.upstreamPath));

  console.log(`Pending upstream content review: ${rows.length}`);
  if (rows.length === 0) {
    console.log('None.');
    return;
  }

  console.log('');
  for (const row of rows) {
    const marker = row.changed ? ' [CHANGED SINCE LOCK]' : '';
    console.log(`- ${row.display} <- ${row.upstreamPath}`);
    console.log(
      `    upstream last change: ${row.upstreamDate || 'unknown'}` +
        `; local last change: ${row.localDate || 'unknown'}${marker}`
    );
  }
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

  const agents = localAgents(options.root);
  const lock = loadLock(options.lock);

  if (options.mode === 'local') {
    const issues = ensureCoverage(agents, lock);
    if (issues.length > 0) {
      console.error('Upstream content lock is incomplete:');
      for (const issue of issues) console.error(`- ${issue}`);
      console.error('');
      console.error('Run `npm run write:upstream-content` after reviewing the new adaptation.');
      process.exit(1);
    }
    console.log(`Upstream content lock covers all ${agents.size} local upstream agents.`);
    return;
  }

  if (!refExists(options.root, options.ref)) missingRef(options);

  if (options.mode === 'bootstrap') {
    const next = bootstrap(options, agents);
    saveLock(options.lock, next);
    console.log(
      `Wrote ${options.lock}: ${Object.keys(next.reviewed).length} reviewed, ` +
        `${Object.keys(next.pending).length} pending (baseline ${next.baseline.slice(0, 12)}).`
    );
    return;
  }

  if (options.mode === 'write') {
    const { added, removed } = writeNewEntries(options, agents, lock);
    saveLock(options.lock, lock);
    console.log(`Updated ${options.lock}: ${added} added, ${removed} removed.`);
    return;
  }

  if (options.accepts.length > 0) {
    const accepted = acceptPaths(options, agents, lock);
    saveLock(options.lock, lock);
    console.log(`Accepted ${accepted.length} path(s):`);
    for (const upstreamPath of accepted) console.log(`- ${upstreamPath}`);
    return;
  }

  if (options.mode === 'report') {
    report(options, agents, lock);
    return;
  }

  const issues = compareBlobs(options, agents, lock);
  if (issues.length > 0) {
    console.error('Upstream content check failed:');
    for (const issue of issues) console.error(`- ${issue}`);
    console.error('');
    console.error('Review the upstream body, update the Japanese adaptation if needed,');
    console.error('then record the review with `npm run accept:upstream-content -- <upstream_path>`.');
    process.exit(1);
  }

  console.log(
    `Upstream content check passed: ${agents.size} agents ` +
      `(${Object.keys(lock.pending).length} pending review) against ${options.ref}.`
  );
}

try {
  main();
} catch (error) {
  console.error(`check-upstream-content: ${error.message}`);
  process.exit(1);
}
