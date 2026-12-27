# The stored runs

Each run is one AI model, alone with one statement and the fixed prompt. The
reply is kept as it came, next to its score.

| Folder | What it is | Runs | Files |
|---|---|---|---|
| `pilot-3/` | the last pilot, read by the author before the rules were fixed | 14 | all five |
| `full-1/` | the final batch, started after the rules were fixed | 8 of 51 planned | US only |

`full-1/plan.json` lists all 51 planned runs and says which 8 were answered.
`docs/FREEZE.md` says why the others are missing.

## How they were made

These are **not** runs in a chat app. Each run was a coding agent with a Claude
model, started with nothing but the statement and the prompt, and told to
answer as in a chat. Two setups:

- **code**: the agent could run code on the file. Medium effort setting.
- **nocode-low**: the agent could only read the file. Low effort setting. The
  Indian file is an `.xlsx`, which this setup cannot open, so it has no such run.

A free chat app may use another model, read a file differently, cut it short or
stop early. Expect it to do worse than these runs, and test it yourself with
the [run sheet](../docs/RUN-SHEET.md).

`tools/audit.js` went through the logs of all 22 runs: none opened the answer
key or any other file of this project. One run read a saved copy of its own long
command output.

## What is in a run folder

- `reply.md`: the reply. The only edit: the path of the run's own folder on the
  machine was replaced by `[folder of this run]` in the few replies that named it.
- `meta.json`: file, model, setup, whether it ran code, tokens used
- `score.json`, `report.txt`: written by `node runs/tools/summarize.js <folder>`

`SUMMARY.md` in each batch folder holds the tables.
