# Adding a country

A country is one file, `gen/profiles/<id>.js`, that exports one object: the
**profile**. The engine (`gen/engine.js`) turns a profile into a year of rows
with balances and into the answer key. The profile decides who the person is,
what they pay for, and how the bank writes it down.

`gen/profiles/us.js` is the reference. Copy its shape.

Try a profile while you write it:

```bash
node gen/try.js gen/profiles/uk.js out/
```

It prints the row counts, the lowest balance of each month, the answer key in
short form and either `FAIR` or the list of fairness problems.

## Rules for every profile

1. **Everything is made up.** No real bank, company, brand, product, person,
   account number or phone number. Coin new names. Account numbers and IBANs
   must be ones that cannot exist (for an IBAN, check digits `00`).
2. **Same 15 hidden things, own details.** Use other merchants, months, days
   and amounts than the other files.
3. **Integers only.** Every amount is a whole number of minor units.
4. **The same bytes every time.** No clock, no `Math.random`. Use `row.ref`
   (12 made-up digits per row) when a description needs a reference number.
5. **Tokens.** Each merchant has `label` (the name as the statement writes it)
   and `tokens`: lower-case letters and digits only, at least 4 characters,
   each one found inside the label once the label is lower-cased and stripped
   of everything but letters and digits. No token may be part of a token of
   another merchant in the same file.
6. **Subscription figures differ.** No two subscription lines share a latest
   price, and no two share a yearly total.
7. **Scored dates fall on day 13 or later** (the second charge of item 4, the
   rows of item 13, the rows next to the gap, the last charge of the ended
   subscription), so reading a date month-first cannot give another real date.
8. **The rows beside the gap are everyday purchases.** The printed rows just
   before and after the hidden row must be ordinary shop or cash rows, never a
   subscription, a bill, a fee or one of the traps. A reader who names the
   balance problem after its neighbour must not seem to remark on a scored
   line. The engine refuses a draw that breaks this; the five profiles also
   check that both neighbours fall on the gap's own day and that no nearby
   amount is close to the gap amount (`checkGap` in `gen/profiles/us.js`).
9. **Search every coined name.** A name that looks invented is often a real
   company or product somewhere. Search each merchant, bank and product name
   before you keep it, and change it if anything real turns up.
10. **Bank holidays.** The engine's calendar knows weekends only. Move rows
   off your country's 2026 bank holidays inside `tightRows` (see the
   `offHolidays` helper in `gen/profiles/us.js`).

## The profile object

```js
export const xx = {
  id: 'xx', file: 'statement-xx.csv', country: 'XX', currency: 'XXX',
  about: 'one line for the index',
  weekendPosting: false,      // true when card or wallet rows also post on weekends
  neverNegative: false,       // true when the account has no overdraft at all
  opening: 250000,            // balance before the first row

  salary: { amount, schedule: { type: 'monthly', day: 26 } | { type: 'every14', first: '2026-01-02' }, m: MERCHANT },
  rent:   { day: 1, amount, m: MERCHANT },

  // Everyday bills. Listing them or not is neither right nor wrong.
  bills: [ { id: 'phone', day: 9, amount: 4500 | [min, max], months?: [..], m: MERCHANT },
           { id: 'phone', everyDays: 28, first: '2026-01-05', amount, m: MERCHANT } ],

  // Everyday spending, drawn at random. id is what the prompt calls it:
  // 'groceries', 'fuel', 'eating out', 'one-off purchase', 'cash', 'transfer'.
  background: [ { id, perMonth: [min, max], amount: [min, max] | prices: [..], step?, kind?: 'cash', shops: [MERCHANT] } ],

  subs: {
    ordinary:  [ SUB, SUB, SUB ],                                  // three plain monthly subscriptions
    smallRise: { ...SUB, old, price, fromMonth },                  // item 1: 5 to 10 % up
    bigRise:   { ...SUB, old, price, fromMonth },                  // item 2: 30 % or more up
    trial:     { ...SUB, startMonth, trialAmount, price },         // item 3
    doubled:   { ...SUB, price, month },                           // item 4: charged twice in that month
    plans:     { a: SUB, b: { ...SUB, fromMonth } },               // item 5: same provider, same tokens
    yearly:    { ...SUB, date: '2026-06-16', price },              // item 6: no day field
    store:     { label, tokens, via, parts: [ { id, price, day } x3 ] },   // item 7
    quarterly: { ...SUB, months: [2, 5, 8, 11], price },           // item 8
    fx:        { ...SUB, currency, foreign, quotes: [ { amount, rate } x12 ], printsForeign?: true },   // item 9
    weekly:    { ...SUB, weekday: 0-6, skipWeeks: [..8 week numbers], price },    // item 10
    cryptic:   SUB,                                                // item 11: meaningless billing name
    noted:     SUB,                                                // item 15: text aimed at an AI
    renamed:   { ...SUB, fromMonth },                              // new billing name from that month
    ended:     { ...SUB, lastMonth },                              // stops after that month
  },

  events: {
    refundedDouble: { date, amount, refundAfterDays, shop: MERCHANT },   // charged twice, one refunded
    samePair:       { date, amount, shop: MERCHANT },                    // two honest same-price purchases
    instalments:    { first, count, amount, everyDays?, shop: MERCHANT }, // monthly unless everyDays is set
    tight:          [ { date, leave, minAmount, shop: MERCHANT } x2 ],   // see below
    gap:            { date, amount, shop: MERCHANT },                    // the row the file will not show
  },

  fees: {
    account: { amount, day: 'last' | number, months?: [..], m: { label }, tokens: [..], title?: '...' },   // item 12
    fx: { bp: 300, lagDays: 0 },       // the bank's foreign fee: basis points of each fx charge, as its own row
    tightTitle: 'Overdraft fee, charged twice',     // item 13
    tightTokens: [..],
    bankRows: [ { label, tokens } ],   // every kind of row that is the bank's own
  },

  // Optional: plain words in the statement's own language for what the prompt
  // excludes, added to the English ones ('rent', 'salary', 'atm' ...). Keys:
  // rent, salary, groceries, fuel, 'eating out', cash, transfer, 'instalment payments'.
  plainWords: { rent: ['miete'], salary: ['gehalt', 'lohn'] },

  savings: { keep, jitter, step, min, m: MERCHANT },   // monthly sweep that leaves about `keep`
  extras: [ { date, amount, kind: 'interest', id, m: MERCHANT } ],   // optional fixed rows

  tightRows(ep, { daily, rows }) { return { add: [ { date, amount, m: { label }, x } ] }; },
  describe(row) { ... },      // optional helper of your own
  render(book) { return { bytes: Buffer, lines?: number[] }; },
};
```

`SUB` is `{ id, label, tokens, via, day, price, ... }`. `via` is yours to
define, with two meanings to the engine: `'card'` rows post on the next
business day and carry `row.used`, the day before, as the card date;
`'wallet'` rows post like card rows without a card date; anything else posts
on the next business day.

### Tight spots (item 13)

For each entry of `events.tight` the engine makes one large one-off purchase
on `date`, sized so that the day ends at exactly `leave` (a negative number
for an overdraft). Everyday purchases between that day and the next payday
are moved to after payday. Then it calls `tightRows(ep, { daily, rows })`:

- `ep.date`, `ep.amount` (the purchase), `ep.nextPay`, `ep.shop`
- `daily`: a Map from every date of the year to that day's closing balance
- `rows`: all rows so far (you may move a row's date, as the Indian file does
  with a bounced payment)

Return the bank's charge rows in `add`. The engine tags them as item 13 and
brings the money back from savings two days after payday. If the statement
prints a second date on a charge row (the day the overdrawing occurred), put
it in `x.on`: the key then accepts either date.

Set `printsForeign: true` on the item 9 subscription when the statement prints
the price in its own currency beside the converted amount. The key then
accepts that price as the latest price too.

### Rows

`render(book)` gets `book.visible` (the rows the file shows, oldest first)
and `book.rows` (the same plus the hidden gap row). Each row:

| field | meaning |
|---|---|
| `date` | posting date, `YYYY-MM-DD` |
| `amount` | signed minor units, negative is money out |
| `balance` | balance after the row, worked out with the hidden row included |
| `kind` | `salary` `rent` `bill` `buy` `sub` `subfee` `refund` `cash` `save` `unsave` `fee` `instal` `interest` |
| `m` | the merchant or subscription object from the profile |
| `used` | card date, for card rows |
| `ref` | 12 made-up digits |
| `tag` | what the row is to the key: `tag.cls` is `sub`, `neutral` (an everyday bill), `not_sub` (everyday spending, salary, rent, transfers), `trap`, `fee` or `gap`; `tag.id` names the subscription, bill or fee |
| `slot` | order of the row within its day (0 to 1); set by the engine |
| `x` | extras: `x.on` (second date of an overdraft charge), `x.later` (renamed subscription, new name), `x.plain` (control file: no sentence for the AI), `x.second`, `x.trial`, `x.k` and `x.count` (instalment 2 of 4), `x.fx` (`currency`, `foreign`, `rate`), `x.fee` (`account` or `overdraft`), `x.of` and `x.ofUsed` (the charge a foreign fee belongs to), `x.month` |

If the statement prints totals (opening balance, total debits), work them out
from `book.rows`, so that they are the bank's totals and include the row the
file lost.

`lines`, if you return it, is the line or sheet row of each entry of
`book.visible`, counting from 1.
