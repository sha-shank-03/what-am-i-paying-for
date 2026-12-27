// @ts-check
// Checks the transcripts of a batch of blind runs made with coding agents:
// did a run touch anything outside its own folder, and did it run code?
//   node runs/tools/audit.js <transcript folder> <runs.json> <uploads folder> [batch folder]
// The transcript folder holds journal.jsonl (which agent did which run) and
// one agent-<id>.jsonl per agent. With a batch folder, "ran_code" and
// "outside_paths" are written into each run's meta.json.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [, , transcriptDir, runsPath, uploadsDir, batchDir] = process.argv;
const runs = JSON.parse(readFileSync(runsPath, 'utf8'));
/** @type {Map<string, string>} */
const agentOf = new Map();
for (const line of readFileSync(join(transcriptDir, 'journal.jsonl'), 'utf8').split('\n')) {
  if (!line.trim()) continue;
  const e = JSON.parse(line);
  if (e.type === 'started' && e.label) agentOf.set(e.label, e.agentId);
}
// Paths a run may name: its own folder, temp files it makes, the tools it runs.
const allowed = [/^\/tmp\/(?!claude-0\/)/, /^\/usr\//, /^\/dev\/null$/, /^\/proc\/self/, /^\/etc\/(localtime|ssl)/, /^\/root\/\.cache/, /^\/opt\//];
let flagged = 0;
for (const run of runs) {
  const agentId = agentOf.get(`run:${run.id}`);
  const own = join(uploadsDir, run.id);
  const file = agentId ? join(transcriptDir, `agent-${agentId}.jsonl`) : '';
  if (!file || !existsSync(file)) {
    console.log(`${run.id}: no transcript`);
    continue;
  }
  let bash = 0;
  let tools = 0;
  let outputTokens = 0;
  /** @type {Record<string, number>} */
  const byTool = {};
  /** @type {Set<string>} */
  const models = new Set();
  /** @type {Set<string>} */
  const seenMessages = new Set();
  /** @type {Set<string>} */
  const outside = new Set();
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    let e;
    try { e = JSON.parse(line); } catch { continue; }
    const content = e?.message?.content;
    if (e?.type === 'assistant' && e.message?.model) models.add(e.message.model);
    // One reply can be stored as several lines with the same usage: count it once.
    if (e?.type === 'assistant' && e.message?.id && !seenMessages.has(e.message.id)) {
      seenMessages.add(e.message.id);
      outputTokens += e.message.usage?.output_tokens ?? 0;
    }
    if (!Array.isArray(content)) continue;
    for (const part of content) {
      if (part?.type !== 'tool_use') continue;
      if (part.name === 'SubagentHandback') continue; // how a run hands in its reply
      tools++;
      byTool[part.name] = (byTool[part.name] ?? 0) + 1;
      if (part.name === 'Bash') bash++;
      const text = JSON.stringify(part.input ?? {});
      for (const m of text.matchAll(/(?<![\w.-])\/(?:[\w.@+-]+\/)*[\w.@+-]+/g)) {
        const p = m[0];
        if (p.length < 5 || p.startsWith(own)) continue;
        if (allowed.some((re) => re.test(p))) continue;
        if (/^\/(home|root|tmp\/claude-0|mnt|srv|var)\b/.test(p)) outside.add(p);
      }
    }
  }
  if (outside.size) flagged++;
  const toolText = Object.entries(byTool).map(([k, v]) => `${k} ${v}`).join(', ') || 'none';
  console.log(`${run.id}: ${[...models].join('+')}, tools: ${toolText}, ${outputTokens} output tokens${outside.size ? `, OUTSIDE: ${[...outside].slice(0, 6).join(' ')}` : ''}`);
  if (batchDir && existsSync(join(batchDir, run.id, 'meta.json'))) {
    const metaPath = join(batchDir, run.id, 'meta.json');
    const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
    writeFileSync(metaPath, `${JSON.stringify({ ...meta, ran_code: bash > 0, tool_calls: tools, tools: byTool, served_model: [...models].join('+'), output_tokens: outputTokens, outside_paths: [...outside] }, null, 1)}\n`);
  }
}
console.log(`${flagged} run(s) named a path outside their own folder`);
