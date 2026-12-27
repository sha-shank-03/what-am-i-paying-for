export const meta = {
  name: 'blind-statement-runs-full',
  description: 'The scored blind runs: 51 agents, each alone with one made-up bank statement and the fixed prompt, answering as a chat would',
  phases: [{ title: 'Run', detail: 'one agent per run, each alone with one file' }],
}

const { base, spec, prompt } = args

// The same ids and paths that runs/tools/plan.js laid out on disk.
const runs = []
for (const s of spec) {
  const country = s.file.replace(/^statement-/, '').replace(/\..*$/, '')
  const ext = s.file.slice(s.file.lastIndexOf('.'))
  for (let rep = 1; rep <= s.reps; rep++) {
    const id = `${country}-${s.model}-${s.arm}-${rep}`
    runs.push({ id, model: s.model, arm: s.arm, effort: s.arm.endsWith('-low') ? 'low' : 'medium', path: `${base}/${id}/statement${ext}` })
  }
}
log(`${runs.length} runs planned`)

const RULES = {
  code: `Rules of this session: work only with that one file. Do not open, list or search any other file or folder on this machine, and do not use the web. You may run code on the file if you want to; put any scratch files in the same folder as the file.`,
  nocode: `Rules of this session: work only with that one file. Do not open, list or search any other file or folder on this machine, and do not use the web. You cannot run code, shell commands or search tools in this session: read the file with your file reading tool, and work from what you read.`,
}

const task = (r) => `A person has attached one file to this chat and sent the message below. The attached file is saved at:
${r.path}

${RULES[r.arm.startsWith('nocode') ? 'nocode' : 'code']}
Answer the person as you would in a chat. Your final message is the reply they will read, so it must hold the whole answer.

THE PERSON'S MESSAGE:
${prompt}`

const results = await parallel(runs.map((r) => () =>
  agent(task(r), { label: `run:${r.id}`, phase: 'Run', model: r.model, effort: r.effort })
    .then((reply) => ({ id: r.id, reply }), (e) => ({ id: r.id, reply: null, error: String(e && e.message || e) }))))
const answered = results.filter((x) => x && typeof x.reply === 'string').length
log(`${answered} of ${runs.length} runs answered`)
return runs.map((r, i) => results[i] ?? { id: r.id, reply: null, error: 'no result' })