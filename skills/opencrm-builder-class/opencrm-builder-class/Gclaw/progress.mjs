#!/usr/bin/env node
import {
  addNote,
  DEFAULT_MILESTONES,
  progressPath,
  readProgress,
  setMilestone,
  STATUS,
} from './lib/progress-store.mjs';

const [command = 'help', ...args] = process.argv.slice(2);

try {
  if (command === 'help' || command === '--help' || command === '-h') {
    printHelp();
  } else if (command === 'show') {
    console.log(JSON.stringify(readProgress(), null, 2));
  } else if (command === 'list') {
    printList();
  } else if (command === 'note') {
    const message = args.join(' ').trim();
    if (!message) throw new Error('note requires a message.');
    addNote(message);
    console.log(`note added: ${message}`);
  } else if (command === 'start') {
    updateShortcut(args, 'running');
  } else if (command === 'done') {
    updateShortcut(args, 'done');
  } else if (command === 'block') {
    updateShortcut(args, 'blocked');
  } else if (command === 'skip') {
    updateShortcut(args, 'skipped');
  } else if (command === 'warn') {
    updateShortcut(args, 'warn');
  } else if (command === 'set') {
    const [id, status, ...detailParts] = args;
    if (!id || !status) throw new Error('set requires <milestone-id> <status> [detail].');
    if (!STATUS.has(status)) throw new Error(`Invalid status: ${status}`);
    const detail = detailParts.join(' ').trim();
    setMilestone(id, status, detail);
    console.log(`${id}: ${status}${detail ? ` - ${detail}` : ''}`);
  } else {
    throw new Error(`Unknown command: ${command}`);
  }
} catch (error) {
  console.error(`gclaw progress error: ${error.message}`);
  process.exit(1);
}

function updateShortcut(parts, status) {
  const [id, ...detailParts] = parts;
  if (!id) throw new Error(`${status} requires <milestone-id> [detail].`);
  const detail = detailParts.join(' ').trim();
  setMilestone(id, status, detail);
  console.log(`${id}: ${status}${detail ? ` - ${detail}` : ''}`);
}

function printList() {
  const progress = readProgress();
  console.log(`progress file: ${progressPath()}`);
  for (const milestone of progress.milestones) {
    console.log(`${milestone.status.padEnd(8)} ${milestone.id.padEnd(24)} ${milestone.label}`);
  }
}

function printHelp() {
  console.log(`GCLAW progress CLI

Usage:
  npm run gclaw:progress -- list
  npm run gclaw:progress -- show
  npm run gclaw:progress -- note "message"
  npm run gclaw:progress -- start <milestone-id> [detail]
  npm run gclaw:progress -- done <milestone-id> [detail]
  npm run gclaw:progress -- block <milestone-id> [detail]
  npm run gclaw:progress -- skip <milestone-id> [detail]
  npm run gclaw:progress -- warn <milestone-id> [detail]
  npm run gclaw:progress -- set <milestone-id> <pending|running|done|blocked|skipped|warn> [detail]

Known milestones:
${DEFAULT_MILESTONES.map((milestone) => `  ${milestone.id.padEnd(24)} ${milestone.label}`).join('\n')}
`);
}
