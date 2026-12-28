#!/usr/bin/env node
'use strict';

/**
 * Reject Simplified Chinese characters in repository text.
 *
 * The character list is limited to Simplified Chinese forms that are not
 * standard Japanese kanji or shinjitai. Shared characters are deliberately
 * left out to avoid false positives on Japanese text. scripts/validate.sh is
 * allowlisted because it intentionally contains Chinese platform names as
 * forbidden-pattern examples.
 */

const { readdirSync, readFileSync } = require('fs');
const { join, relative, resolve, sep } = require('path');

const DEFAULT_ROOT = resolve(__dirname, '..');
const ALLOWLIST = new Set(['scripts/validate.sh']);
const SKIP_DIRS = new Set(['.git', 'node_modules', '.code-review-graph', '.claude']);
const EXTS = new Set(['.md', '.json', '.js', '.mjs', '.sh', '.yml', '.yaml', '.txt', '.py']);
const FORBIDDEN = new Set('\u4e1c\u4e2a\u4e3a\u4e48\u4e66\u4e70\u4e8e\u4ece\u4eec\u4f18\u4f60\u5173\u52a1\u5356\u53d1\u5417\u5462\u54ea\u5907\u590d\u5956\u5979\u5b9e\u5bfc\u5e05\u5e08\u5e76\u5e93\u5f02\u5f20\u5f52\u5f55\u62a5\u65f6\u6784\u6863\u68c0\u6d4b\u7075\u707e\u7231\u7237\u7275\u727a\u72ee\u739b\u73af\u73b0\u7545\u7597\u75af\u762b\u76d1\u76d6\u76d8\u7840\u786e\u788d\u7978\u79bb\u79cd\u79ef\u7a33\u7a77\u7a83\u7a8d\u7ade\u7b14\u7b3c\u7b51\u7b5b\u7b7e\u7b80\u7c7b\u7cae\u7d27\u7ea0\u7ea2\u7ea4\u7ea6\u7ea7\u7eaa\u7eaf\u7eb2\u7eb3\u7eb5\u7eb7\u7eb8\u7eb9\u7ebf\u7ec3\u7ec4\u7ec6\u7ec7\u7ec8\u7ecd\u7ecf\u7ed1\u7ed2\u7ed3\u7ed5\u7ed8\u7ed9\u7edc\u7edd\u7edf\u7ee7\u7ee9\u7eea\u7eed\u7ef4\u7efc\u7eff\u7f13\u7f16\u7f18\u7f29\u7f34\u7f51\u7f57\u7f5a\u804c\u8054\u806a\u8083\u80dc\u810f\u8111\u8138\u814a\u817e\u8206\u8230\u827a\u8282\u82a6\u82cf\u82f9\u8303\u8327\u8350\u8363\u836f\u83b1\u83b2\u83b7\u841d\u8425\u8427\u84dd\u864f\u867d\u8680\u8681\u86ee\u8865\u886c\u89c1\u89c2\u89c4\u89c6\u89c8\u89c9\u8ba1\u8ba2\u8ba4\u8ba8\u8ba9\u8bad\u8bae\u8baf\u8bb0\u8bb2\u8bb3\u8bb6\u8bbc\u8bbe\u8bbf\u8bc0\u8bc1\u8bc4\u8bc6\u8bc9\u8bca\u8bcd\u8bd1\u8bd5\u8bd7\u8bda\u8bdd\u8bde\u8be2\u8be5\u8be6\u8bed\u8bef\u8bf4\u8bf5\u8bf7\u8bf8\u8bfa\u8bfb\u8bfe\u8c01\u8c03\u8c05\u8c08\u8c0a\u8c0b\u8c13\u8c1c\u8c22\u8c28\u8c31\u8d1d\u8d1f\u8d21\u8d22\u8d23\u8d24\u8d25\u8d26\u8d27\u8d28\u8d29\u8d2a\u8d2d\u8d2f\u8d34\u8d35\u8d37\u8d38\u8d39\u8d3a\u8d3c\u8d3e\u8d44\u8d4b\u8d4c\u8d4f\u8d54\u8d56\u8d5a\u8d5b\u8d5e\u8d60\u8d62\u8d75\u8d76\u8d8b\u8d9f\u8f66\u8f68\u8f6c\u8f6e\u8f6f\u8f70\u8f7b\u8f7d\u8f83\u8f85\u8f86\u8f88\u8f89\u8f90\u8f91\u8f93\u8f96\u8f99\u8fa9\u8fb9\u8fbe\u8fc1\u8fc7\u8fc8\u8fd0\u8fd8\u8fd9\u8fdb\u8fdc\u8fdd\u8fde\u8fdf\u9002\u9009\u900a\u9012\u903b\u9057\u9065\u9093\u90ae\u90d1\u9171\u917f\u91ca\u9274\u94a5\u94b1\u94c1\u94dc\u94dd\u94fa\u94fe\u9500\u9501\u950b\u9510\u9519\u951a\u952e\u9547\u955c\u957f\u95e8\u95ea\u95ed\u95ee\u95ef\u95f2\u95f4\u95f7\u95fb\u9600\u9601\u9605\u961f\u9633\u9634\u9635\u9636\u9645\u9646\u9648\u9655\u9669\u9690\u96be\u96fe\u97e9\u9875\u9876\u9879\u987a\u987b\u987e\u987f\u9884\u9886\u9887\u9891\u9897\u9898\u989c\u989d\u98ce\u98de\u996d\u996e\u9a6c\u9a71\u9a73\u9a76\u9a7b\u9a7c\u9a7e\u9a8c\u9a91\u9a97\u9a9a\u9aa4\u9c7c\u9c81\u9c9c\u9e1f\u9e21\u9e23\u9e26\u9e2d\u9e3f\u9e45\u9e70\u9f50\u9f7f\u9f84\u9f99\u9f9f');

function usage(stream = console.log) {
  stream([
    'Usage: node scripts/check-no-chinese.js [options]',
    '',
    'Options:',
    '  --root <dir>   Repository root to scan (default: parent of scripts/)',
    '  --help         Show this help',
  ].join('\n'));
}

function parseRoot(argv) {
  let root = DEFAULT_ROOT;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      usage();
      process.exit(0);
    } else if (arg === '--root') {
      if (!argv[i + 1]) throw new Error('--root requires a directory');
      root = resolve(argv[i + 1]);
      i += 1;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return root;
}

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      yield* walk(join(dir, entry.name));
    } else if (entry.isFile()) {
      yield join(dir, entry.name);
    }
  }
}

function main() {
  let root;
  try {
    root = parseRoot(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    usage(console.error);
    process.exit(1);
  }

  const hits = [];
  for (const file of walk(root)) {
    const rel = relative(root, file).split(sep).join('/');
    if (ALLOWLIST.has(rel)) continue;
    const ext = rel.slice(rel.lastIndexOf('.'));
    if (!EXTS.has(ext)) continue;
    let text;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      for (const ch of lines[i]) {
        if (FORBIDDEN.has(ch)) {
          hits.push(`${rel}:${i + 1}: U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`);
        }
      }
    }
  }

  if (hits.length > 0) {
    console.error('Simplified Chinese characters found:');
    for (const hit of hits) console.error(`- ${hit}`);
    console.error('Rewrite the text in Japanese or English, or add a justified allowlist entry.');
    process.exit(1);
  }
  console.log('No Simplified Chinese characters found in repository text.');
}

main();
