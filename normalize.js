#!/usr/bin/env node
'use strict';
const fs = require('fs');

const filePath = process.argv[2];
if (!filePath) {
  process.stderr.write('Usage: node normalize.js <file>\n');
  process.exit(1);
}

const text = fs.readFileSync(filePath, 'utf8');
const lines = text.split('\n');

const out = lines.map(line => {
  let normalized = line.replace(/[ \t]+/g, ' ');
  normalized = normalized.trim();
  return normalized;
});

process.stdout.write(out.join('\n'));
