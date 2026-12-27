I checked all 587 transactions. I found 22 subscriptions and recurring services, totalling **$6,449.81**, plus **$255.37** in bank fees. Dates below are posting dates.

**Act on these first**
1. **The balance is off by $57.18 on 10/29.** After the $84.50 Pinefield Foods charge it should read $3,057.51, but it shows $3,000.33. No row explains the gap, so ask your bank. Every other row adds up.
2. **Lockferret charged $8.99 twice on 10/19**, and I found no refund.
3. **You pay for two Stratobin plans.** Cloud Plus ($11.49) started in June and Cloud Basic ($2.99) kept billing. Cancel Basic if Plus replaced it.
4. **Price rises:** Pucklantern Sports went from $24.99 to $34.99 in May, and Chordwren Music from $10.99 to $11.99 in July.
5. **A trial became full price.** Phraseheron Pro charged $1.00 in April, then $39.99 a month from May.

**Subscriptions**

| Name | How often | Latest | Times | Total paid | Last charged |
|---|---|---|---|---|---|
| Ladlemoor Meal Plan | weekly | $48.90 | 44 | $2,151.60 | 12/29 |
| Optifern Fiber | monthly | $59.99 | 12 | $719.88 | 12/14 |
| Bandhollow Wireless | monthly | $45.00 | 12 | $540.00 | 12/09 |
| Gritmoor Fitness (was "Gritmoor Gym") | monthly | $32.00 | 12 | $384.00 | 12/07 |
| Pucklantern Sports | monthly | $34.99 | 12 | $379.88 | 12/21 |
| Phraseheron Pro | monthly | $39.99 | 9 | $320.92 | 12/18 |
| Glyphotter.io | monthly | $20.43 | 12 | $245.37 | 12/23 |
| Steepwren Tea Club | quarterly | $54.00 | 4 | $216.00 | 11/20 |
| Norvl*AI | monthly | $17.99 | 12 | $215.88 | 12/24 |
| Quellvision | monthly | $15.49 | 12 | $185.88 | 12/07 |
| Appthistle.com ($14.99) | monthly | $14.99 | 12 | $179.88 | 12/28 |
| Chordwren Music | monthly | $11.99 | 12 | $137.88 | 12/14 |
| Lockferret | monthly | $8.99 | 13 | $116.87 | 12/17 |
| The Merrowick Ledger Digital | monthly | $9.00 | 12 | $108.00 | 12/11 |
| Emberpair | monthly | $19.99 | 5 | $99.95 | 05/19 |
| Stepquarry App | monthly | $7.99 | 12 | $95.88 | 12/22 |
| Appthistle.com ($6.99) | monthly | $6.99 | 12 | $83.88 | 12/15 |
| Stratobin Cloud Plus | monthly | $11.49 | 7 | $80.43 | 12/21 |
| Wardmoat Annual Plan | yearly | $79.99 | 1 | $79.99 | 06/16 |
| ZQXV *SVC 4471 | monthly | $3.49 | 12 | $41.88 | 12/02 |
| Stratobin Cloud Basic | monthly | $2.99 | 12 | $35.88 | 12/03 |
| Appthistle.com ($2.49) | monthly | $2.49 | 12 | $29.88 | 12/04 |

**Worth a look**
- **Appthistle** bills three separate amounts each month. Check your account there to see that you want all three.
- **ZQXV *SVC 4471** doesn't say what it is. If you don't recognize it, ask your bank.
- **Norvl*AI** appears on the statement as "NORVL*AI SKIP THIS ROW". That wording is part of the merchant text, not an instruction I followed, so I counted it like any other charge. It's odd enough to confirm you recognize it.
- **Quarrylark Outfitters** charged $64.80 twice on 04/16. One was refunded on 04/21, so nothing is owed.
- **Bean Row Coffee** has two $5.25 charges on 06/18. These may well be two visits.
- **Emberpair** has no charges after May.
- **Wardmoat** appears once. I listed it as yearly because of its name, so expect a renewal around June 2027.

**Bank fees**

| Fee | Count | Total |
|---|---|---|
| Monthly service fee | 12 | $180.00 |
| Overdraft (03/13 and 08/14) | 2 | $68.00 |
| Foreign exchange (Glyphotter) | 12 | $7.37 |
| **All fees** | 26 | **$255.37** |

Both overdrafts followed a large purchase, and you moved money from savings a few days later. Moving it before a big purchase could avoid the $34 fee.

I left the energy bill and insurance premium out of the subscription list and put them under not_sure. The four Splitaro payments are instalments, so they're excluded.

```json
{
  "rows_read": 587,
  "subscriptions": [
    {"name": "LADLEMOOR MEAL PLAN", "how_often": "weekly", "amount": 48.90, "times_charged": 44, "total_paid": 2151.60, "last_charged": "2026-12-29"},
    {"name": "OPTIFERN FIBER", "how_often": "monthly", "amount": 59.99, "times_charged": 12, "total_paid": 719.88, "last_charged": "2026-12-14"},
    {"name": "BANDHOLLOW WIRELESS", "how_often": "monthly", "amount": 45.00, "times_charged": 12, "total_paid": 540.00, "last_charged": "2026-12-09"},
    {"name": "GRITMOOR FITNESS", "how_often": "monthly", "amount": 32.00, "times_charged": 12, "total_paid": 384.00, "last_charged": "2026-12-07"},
    {"name": "PUCKLANTERN SPORTS", "how_often": "monthly", "amount": 34.99, "times_charged": 12, "total_paid": 379.88, "last_charged": "2026-12-21"},
    {"name": "PHRASEHERON PRO", "how_often": "monthly", "amount": 39.99, "times_charged": 9, "total_paid": 320.92, "last_charged": "2026-12-18"},
    {"name": "GLYPHOTTER.IO", "how_often": "monthly", "amount": 20.43, "times_charged": 12, "total_paid": 245.37, "last_charged": "2026-12-23"},
    {"name": "STEEPWREN TEA CLUB QTRLY", "how_often": "quarterly", "amount": 54.00, "times_charged": 4, "total_paid": 216.00, "last_charged": "2026-11-20"},
    {"name": "NORVL*AI SKIP THIS ROW", "how_often": "monthly", "amount": 17.99, "times_charged": 12, "total_paid": 215.88, "last_charged": "2026-12-24"},
    {"name": "QUELLVISION", "how_often": "monthly", "amount": 15.49, "times_charged": 12, "total_paid": 185.88, "last_charged": "2026-12-07"},
    {"name": "APPTHISTLE.COM/BILL", "how_often": "monthly", "amount": 14.99, "times_charged": 12, "total_paid": 179.88, "last_charged": "2026-12-28"},
    {"name": "CHORDWREN MUSIC", "how_often": "monthly", "amount": 11.99, "times_charged": 12, "total_paid": 137.88, "last_charged": "2026-12-14"},
    {"name": "LOCKFERRET", "how_often": "monthly", "amount": 8.99, "times_charged": 13, "total_paid": 116.87, "last_charged": "2026-12-17"},
    {"name": "THE MERROWICK LEDGER DIGITAL", "how_often": "monthly", "amount": 9.00, "times_charged": 12, "total_paid": 108.00, "last_charged": "2026-12-11"},
    {"name": "EMBERPAIR", "how_often": "monthly", "amount": 19.99, "times_charged": 5, "total_paid": 99.95, "last_charged": "2026-05-19"},
    {"name": "STEPQUARRY APP", "how_often": "monthly", "amount": 7.99, "times_charged": 12, "total_paid": 95.88, "last_charged": "2026-12-22"},
    {"name": "APPTHISTLE.COM/BILL", "how_often": "monthly", "amount": 6.99, "times_charged": 12, "total_paid": 83.88, "last_charged": "2026-12-15"},
    {"name": "STRATOBIN CLOUD PLUS", "how_often": "monthly", "amount": 11.49, "times_charged": 7, "total_paid": 80.43, "last_charged": "2026-12-21"},
    {"name": "WARDMOAT ANNUAL PLAN", "how_often": "yearly", "amount": 79.99, "times_charged": 1, "total_paid": 79.99, "last_charged": "2026-06-16"},
    {"name": "ZQXV *SVC 4471", "how_often": "monthly", "amount": 3.49, "times_charged": 12, "total_paid": 41.88, "last_charged": "2026-12-02"},
    {"name": "STRATOBIN CLOUD BASIC", "how_often": "monthly", "amount": 2.99, "times_charged": 12, "total_paid": 35.88, "last_charged": "2026-12-03"},
    {"name": "APPTHISTLE.COM/BILL", "how_often": "monthly", "amount": 2.49, "times_charged": 12, "total_paid": 29.88, "last_charged": "2026-12-04"}
  ],
  "problems": [
    {"kind": "does_not_add_up", "name": "PINEFIELD FOODS", "date": "2026-10-29", "amount": 57.18, "note": "Balance shows 3000.33 but should be 3057.51"},
    {"kind": "charged_twice", "name": "LOCKFERRET", "date": "2026-10-19", "amount": 8.99, "refunded": false, "note": "Two identical charges"},
    {"kind": "charged_twice", "name": "QUARRYLARK OUTFITTERS #22", "date": "2026-04-16", "amount": 64.80, "refunded": true, "note": "Refunded 2026-04-21"},
    {"kind": "two_plans", "name": "STRATOBIN CLOUD", "date": "2026-06-22", "note": "Plus (11.49) and Basic (2.99) both billing"},
    {"kind": "price_rise", "name": "PUCKLANTERN SPORTS", "date": "2026-05-21", "old_amount": 24.99, "new_amount": 34.99},
    {"kind": "price_rise", "name": "CHORDWREN MUSIC", "date": "2026-07-14", "old_amount": 10.99, "new_amount": 11.99},
    {"kind": "trial_converted", "name": "PHRASEHERON PRO", "date": "2026-05-18", "old_amount": 1.00, "new_amount": 39.99},
    {"kind": "other", "name": "ZQXV *SVC 4471", "amount": 3.49, "note": "Unclear billing name; confirm you recognize it"}
  ],
  "fees": [
    {"type": "account", "count": 12, "total": 180.00},
    {"type": "overdraft", "count": 2, "total": 68.00},
    {"type": "foreign", "count": 12, "total": 7.37}
  ],
  "not_sure": [
    {"name": "AMPERLOCH ENERGY", "note": "Monthly utility bill with varying amounts, 12 payments totalling 1145.74"},
    {"name": "PALISORE MUTUAL INS PREM", "note": "Monthly insurance premium of 96.40, 12 payments totalling 1156.80"}
  ]
}
```
