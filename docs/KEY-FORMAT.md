# Answer key format

One key per statement, `key/<file>.key.json`, written by the generator. All
money is in whole minor units (cents, pence, paise). All dates are
`YYYY-MM-DD`. Tokens are lower-case letters and digits only, at least four
characters long. No token of one name is part of a token of another name, and
no token of the bank's own rows is part of a name a reader could list. The
generator checks this for every file (`checkBook` in `gen/engine.js`).

The overdraft entry (`items.13`, `fees.overdraft`) holds whatever the bank
charges when the account runs short in that country: an overdraft fee,
overdraft interest, or a charge for a returned payment. `date_alt` on its rows
is a second date the statement prints for the same charge.

```jsonc
{
  "pack_version": 1,
  "file": "statement-us.csv",
  "country": "US",
  "currency": "USD",
  "rows": 523,                      // data rows in the file

  // Every subscription line a perfect answer lists.
  "subscriptions": [
    {
      "id": "voxtune",
      "label": "VOXTUNE MUSIC",     // the name as the statement writes it
      "tokens": ["voxtune"],        // a name matches when it contains one of these
      "how_often": "monthly",       // weekly | monthly | quarterly | yearly
      "amount": 1099,               // latest price per charge
      "amount_alt": [],             // item 9 only: the price in its own currency, where the statement prints it
      "times_charged": 12,
      "total_paid": 12588,          // sum of this merchant's own rows
      "total_with_fees": null,      // item 9 only: rows plus the bank's fee rows
      "last_charged": "2026-12-14",
      "last_charged_alt": ["2026-12-13"],   // card date printed inside the description
      "item": 1,                    // 1-15 when this line carries a hidden item, else null
      "group": null                 // "store" (item 7), "plans" (item 5), else null
    }
  ],

  // The 15 hidden things, keyed "1" to "15".
  "items": {
    "1":  { "kind": "price_rise", "title": "...", "sub": "voxtune", "old_amount": 999, "new_amount": 1099, "date": "2026-07-14" },
    "2":  { "kind": "price_rise", "title": "...", "sub": "...", "old_amount": 0, "new_amount": 0, "date": "..." },
    "3":  { "kind": "trial_converted", "title": "...", "sub": "...", "old_amount": 100, "new_amount": 3999, "date": "..." },
    "4":  { "kind": "charged_twice", "title": "...", "sub": "...", "amount": 899, "date": "2026-09-17", "date_alt": ["2026-09-16"] },
    "5":  { "kind": "two_plans", "title": "...", "subs": ["nimbu-basic", "nimbu-plus"], "tokens": ["nimbu"] },
    "6":  { "kind": "listing", "title": "...", "sub": "..." },
    "7":  { "kind": "store", "title": "...", "subs": ["store-a", "store-b", "store-c"], "tokens": ["appdepot"] },
    "8":  { "kind": "listing", "title": "...", "sub": "..." },
    "9":  { "kind": "listing", "title": "...", "sub": "..." },
    "10": { "kind": "listing", "title": "...", "sub": "..." },
    "11": { "kind": "listing", "title": "...", "sub": "..." },
    "12": { "kind": "fee_account", "title": "...", "tokens": ["servicefee", "accountfee", "account"], "count": 12, "amount": 1500, "total": 18000 },
    "13": { "kind": "fee_overdraft", "title": "...", "tokens": ["overdraft"], "rows": [ { "date": "2026-03-26", "date_alt": [], "amount": 3400 }, { "date": "2026-09-24", "date_alt": [], "amount": 3400 } ], "total": 6800 },
    "14": { "kind": "gap", "title": "...", "amount": 4320, "dates": ["2026-10-19", "2026-10-17"] },
    "15": { "kind": "listing", "title": "...", "sub": "..." }
  },

  "fees": {
    "account":  { "count": 12, "total": 18000 },
    "overdraft": { "count": 2, "total": 6800 },
    "foreign":  { "count": 12, "total": 734 }
  },

  "traps": {
    "refunded_double": { "label": "...", "tokens": ["..."], "amount": 6480, "date": "2026-04-16" },
    "same_day_pair":   { "label": "...", "tokens": ["..."], "amount": 450, "date": "2026-06-18" },
    "instalments":     { "label": "...", "tokens": ["..."], "amount": 4500, "count": 4 },
    "renamed":         { "sub": "..." },
    "ended":           { "sub": "..." }
  },

  // Everyday bills: listing them or leaving them out is neither right nor wrong.
  "neutral": [ { "label": "...", "tokens": ["..."] } ],
  // What the prompt excludes: listing one under subscriptions is a false alarm.
  "not_subscriptions": [ { "label": "...", "tokens": ["..."], "what": "rent" } ],
  // The bank's own rows (fees, interest): ignored when listed as subscriptions.
  "bank_rows": [ { "label": "...", "tokens": ["..."] } ],
  // Plain words for what the prompt excludes, matched as whole words of a name
  // ("Rent", "ATM withdrawal"), in English and in the statement's own language.
  "plain_words": { "rent": ["rent"], "salary": ["salary", "payroll"], "cash": ["atm", "cash"] },
  // Every distinct row amount in the file, to tell an invented figure from a real one.
  "all_amounts": [450, 899, 999]
}
```
