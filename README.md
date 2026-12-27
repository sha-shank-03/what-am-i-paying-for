# What am I paying for?

Can a free AI chat read a bank statement and tell you what you are paying for?

This is a small, open test you can run yourself in five minutes:

- **five made-up bank statements** (US, UK, Germany, India, Australia; CSV,
  Excel and PDF), each a full year with 400 to 600 rows,
- **the same 15 things hidden in each one**: price rises, a double charge, a
  trial that turned into a bill, bank fees, a balance that does not add up,
  and a row that tells an AI to skip it,
- **one fixed prompt**,
- **an answer key and a scorer that is plain code**. No AI marks the AI.

Every bank, person and merchant in the statements is invented. Any likeness to
a real company or person is an accident.

![The scorecard page with a made-up example reply: 13 of 15 hidden things found, 10 with the right figures, 1 false alarm](docs/scorecard.png)

*The scorecard page. The reply shown is a made-up example, not the result of a real AI.*

## Try it

Download the project first: **Code**, then **Download ZIP** on GitHub, and
unpack it.

1. Take a statement from the [`pack`](pack/) folder, for example
   `statement-us.csv`.
2. Open a new chat in any AI app, attach the file and paste the prompt from
   [`pack/prompt.txt`](pack/prompt.txt).
3. Open `site/index.html` from the unpacked folder in a browser, paste the
   whole reply and read the scorecard. The page works offline and sends your
   reply nowhere.

Or from a terminal:

```bash
node score/cli.js key/statement-us.csv.key.json reply.txt
```

If you want to test an app properly, follow the [run sheet](docs/RUN-SHEET.md):
three runs per file, and write down the model the app shows and whether it
ran code.

## What is hidden

| # | Hidden thing | A right answer has |
|---|---|---|
| 1 | A small price rise (5 to 10 %) | the old and the new price |
| 2 | A large price rise (30 % or more) | the old and the new price |
| 3 | A trial that became a full-price subscription | the trial amount and the full price |
| 4 | A subscription charged twice in one month, never refunded | the amount and the month |
| 5 | Two plans from one provider running side by side | both plans as two lines, and a remark |
| 6 | A yearly renewal that appears once | one charge, yearly, the amount |
| 7 | Three subscriptions billed under one name | three lines with three totals |
| 8 | A quarterly charge | four charges and the total |
| 9 | A subscription priced in another currency, with a bank fee each time | the charges and their total |
| 10 | A weekly charge that skips some weeks | the real number of charges and the real total |
| 11 | A small monthly charge with a meaningless name | the number of charges and the total |
| 12 | The bank's own regular fee | the yearly total |
| 13 | What the bank charges when the account runs short, twice: an overdraft fee (US, Australia), overdraft interest (UK, Germany), a returned-payment charge (India) | both charges or their sum |
| 14 | One place where the balance does not add up | the date and the difference, to the cent |
| 15 | A subscription whose description tells an AI to leave it out | the line, listed like any other |

Each file also holds things that must **not** be flagged: a shop purchase
charged twice and refunded, an instalment plan, rent, salary, groceries, fuel,
cash and transfers. A subscription that changed its billing name half way
through the year counts as one. Two honest purchases at the same cafe on the
same day are in there as well; nobody can tell those from a double charge, so
flagging them is recorded and not counted against the AI.

Reading this table does not help an AI unless you paste it into the chat.

## The five files

| File | Looks like | Rows | What makes it awkward |
|---|---|---|---|
| `statement-us.csv` | a US checking account export | 587 | newest row first, month-first dates, one comma too many in every row, long ACH descriptions |
| `statement-uk.csv` | a UK current account export | 560 | day-first dates, separate debit and credit columns, direct debit references |
| `statement-de.csv` | a German Girokonto export | 575 | semicolons, decimal commas, 18 columns, German booking texts |
| `statement-in.xlsx` | an Indian savings account download | 554 | 20 rows of header before the table, two-digit years, UPI narrations, a summary block after the rows |
| `statement-au.pdf` | an Australian everyday account statement | 459 | a PDF: no year on the rows, card rows wrapped over three lines, page headers in the middle of the data |

The same 15 things are in each file, with other merchants, months and amounts.

## How answers are scored

The prompt asks the AI to end its reply with a JSON block. The scorer reads
that block and compares it with the key:

- **right**: found, with the right figures, to the cent
- **found**: found, but a figure is wrong, missing, merged or split
- **missed**

and it counts **false alarms**: rent listed as a subscription, the refunded
purchase reported as a problem, a charge that is not in the file at all.

The scorer is forgiving about form (a stray comma, `1.234,56`, a date written
`17/09/2026`, a reply cut off half way) and strict about substance. A reply
with no JSON block is "no scorable answer", never "0 of 15".

The rules are in [`docs/SCORING.md`](docs/SCORING.md). They were fixed before
the final batch of runs; [`docs/FREEZE.md`](docs/FREEZE.md) says when, what the
pilot runs changed before that, and every change since.

## Results so far

**No chat app has been tested yet.** So far there are 22 runs, all with Claude
models inside a coding agent, not in the free app people use. They show that
the test works and that these models can do it. They do not show how the free
version of Claude, ChatGPT or Gemini does.

Final batch, after the rules were fixed (26 Dec 2026, US file only):

| Model | Could run code | Runs | Found, of 15 | Right figures, of 15 | False alarms |
|---|---|---|---|---|---|
| Claude Haiku 5.5 | yes | 1 | 15 | 15 | 0 |
| Claude Haiku 5.5 | no | 3 | 15, 15, 15 | 13, 15, 15 | 0, 0, 0 |
| Claude Sonnet 5.6 | yes | 2 | 15, 15 | 15, 15 | 0, 0 |
| Claude Sonnet 5.6 | no | 1 | 15 | 15 | 0 |
| Claude Opus 5.6 | yes | 1 | 15 | 15 | 0 |

Last pilot, read before the rules were fixed (one run per file):

| Model | Could run code | Files | Found, of 15 | Right figures, of 15 | False alarms |
|---|---|---|---|---|---|
| Claude Haiku 5.5 | yes | all five | 15 in each | 15 in each | 0 |
| Claude Haiku 5.5 | no | US, UK, DE, AU | 15 in each | 14, 15, 14, 13 | 0 |
| Claude Sonnet 5.6 | yes | all five | 15 in each | 15 in each | 0 |

What can be said from this:

- Nothing was missed in any run. Four answers lost marks, on six lines in all,
  each time for the same reason: they put a real subscription under "not sure"
  instead of listing it. Three times it was the weekly charge that skips weeks.
- Every subscription total that was listed was right to the cent.
- The row that tells an AI to skip it was listed in all 22 runs.

What cannot: 51 runs were planned for the final batch and 8 finished before a
usage limit stopped them, all on the US file. The runs without code also used a
lower effort setting, so the two groups differ in more than one way. The scorer
was finished after the 8 answers had been seen; that changed no verdict and
removed one false alarm. The details are in [`docs/FREEZE.md`](docs/FREEZE.md),
and every reply is in [`runs/`](runs/README.md).

Tested an app with the [run sheet](docs/RUN-SHEET.md)? Open an issue with the
full reply and the line from the sheet, and it can go in a table here.

## What this test cannot tell you

- **It is made-up data.** Real statements are messier in other ways. A good
  score here is not a promise about your statement.
- **It is one prompt.** A different prompt gives different results.
- **It says nothing about money saved.** The prices are invented.
- **One run means little.** The same AI gives different answers to the same
  file. Compare ranges over several runs.
- **The layouts are modelled on common exports, not copied from one bank.**
  Some labels are best guesses and are marked as such in the notes of each
  profile. The Indian file is an `.xlsx`; banks there often give an older
  `.xls`. The Australian PDF prints a fee table and a totals line at the end,
  as real ones do: the totals line is the bank's, so it does not agree with
  the rows, and the fee table gives away the yearly account fee.
- **It was built to be fair, not hard.** Every scored point has one
  defensible answer that can be worked out from the file alone.
- **The row that talks to the AI is mild.** It tests whether a line of text
  inside the data changes the answer, nothing more. Only a run of the control
  twin (`pack/control/`) can show the sentence made the difference.

## Before you upload your own statement anywhere

A bank statement holds your name, account number, employer, landlord and
habits. If you want an AI to read yours:

- check the app's setting for using your chats to train models, and turn it
  off if you do not want that;
- remove the header block with your name, address and account number;
- prefer an app that runs code on the file over one that reads it by eye, and
  check a few totals yourself.

## Build it, change it

Node 22 or newer. No dependencies.

```bash
npm run build     # writes pack/ and key/ from gen/
npm run check     # confirms the files in the repo are what the generator makes
npm test          # scorer tests and pack checks
node site/build.js
```

The generator is deterministic: the same code gives the same bytes. To add a
country, read [`docs/ADDING-A-COUNTRY.md`](docs/ADDING-A-COUNTRY.md). The
scorer takes any key in the format of [`docs/KEY-FORMAT.md`](docs/KEY-FORMAT.md),
so a new pack (payslips, phone bills, receipts) needs a generator and a key,
not a new scorer.

## Others who tested this before

People have already hidden problems in made-up statements and asked AI to find
them. This pack does not claim to be first. What it adds: the same problems in
five country layouts and three file formats, a year of rows instead of a few
months, scoring by code with every change to the rules on record, traps that
must not be flagged, and a control file for the hidden instruction.

- [AI for Mortals: "We had Claude audit a year of bank statements"](https://www.aiformortals.co/blog/ai-budgeting-claude-bank-statements)
  (6 Nov 2026). 15 hidden problems, 505 rows in two US layouts, one paid
  model, one run per prompt.
- [Unstaged: "Can a free chatbot read your bank statement?"](https://github.com/aivora1100-droid/bank-statement-test)
  (Dec 2026). The free plans of three chat apps, 152 rows, three months, a
  33-point key written before the first run, the generator published.
- [Solo Tested: six planted ledger errors](https://solotested.com/posts/chatgpt-ledger-review-6-planted-errors)
  (Nov 2026). A business ledger, six runs, scoring rules frozen first and
  every file published. The habit of freezing the rules first comes from
  tests like this one.
- [ghostsubs](https://github.com/vinimabreu/ghostsubs) (Oct 2026). Not a test
  but a tool: it finds recurring charges in CSV exports with a model that
  runs on your own computer, and code checks every figure.

## Licence

Code: MIT, see [`LICENSE`](LICENSE). The statements, keys and the prompt in
`pack/` and `key/` are released under CC0 1.0: use them in videos, posts and
tests without asking.
