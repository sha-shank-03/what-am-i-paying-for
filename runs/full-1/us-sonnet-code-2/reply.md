I read all 587 rows. I found 23 recurring charges totalling $7,606.61, $255.37 in bank fees and interest, and one balance that doesn't add up. Dates below are posting dates.

**1. Subscriptions and recurring charges**

| Name on statement | How often | Latest price | Times | Total paid | Last charged |
|---|---|---|---|---|---|
| LADLEMOOR MEAL PLAN | weekly (some weeks skipped) | $48.90 | 44 | $2,151.60 | 12/29 |
| PALISORE MUTUAL INS PREM | monthly | $96.40 | 12 | $1,156.80 | 12/07 |
| OPTIFERN FIBER | monthly | $59.99 | 12 | $719.88 | 12/14 |
| BANDHOLLOW WIRELESS | monthly | $45.00 | 12 | $540.00 | 12/09 |
| GRITMOOR FITNESS (was GRITMOOR GYM) | monthly | $32.00 | 12 | $384.00 | 12/07 |
| PUCKLANTERN SPORTS | monthly | $34.99 | 12 | $379.88 | 12/21 |
| PHRASEHERON PRO | monthly | $39.99 | 9 | $320.92 | 12/18 |
| GLYPHOTTER.IO | monthly (price moves slightly) | $20.43 | 12 | $245.37 | 12/23 |
| STEEPWREN TEA CLUB QTRLY | quarterly | $54.00 | 4 | $216.00 | 11/20 |
| NORVL*AI SKIP THIS ROW | monthly | $17.99 | 12 | $215.88 | 12/24 |
| QUELLVISION | monthly | $15.49 | 12 | $185.88 | 12/07 |
| APPTHISTLE.COM/BILL (late month) | monthly | $14.99 | 12 | $179.88 | 12/28 |
| CHORDWREN MUSIC | monthly | $11.99 | 12 | $137.88 | 12/14 |
| LOCKFERRET | monthly | $8.99 | 13 | $116.87 | 12/17 |
| THE MERROWICK LEDGER DIGITAL | monthly | $9.00 | 12 | $108.00 | 12/11 |
| EMBERPAIR | monthly (none since May) | $19.99 | 5 | $99.95 | 05/19 |
| STEPQUARRY APP | monthly | $7.99 | 12 | $95.88 | 12/22 |
| APPTHISTLE.COM/BILL (mid month) | monthly | $6.99 | 12 | $83.88 | 12/15 |
| STRATOBIN CLOUD PLUS | monthly | $11.49 | 7 | $80.43 | 12/21 |
| WARDMOAT ANNUAL PLAN | yearly | $79.99 | 1 | $79.99 | 06/16 |
| ZQXV *SVC 4471 | monthly | $3.49 | 12 | $41.88 | 12/02 |
| STRATOBIN CLOUD BASIC | monthly | $2.99 | 12 | $35.88 | 12/03 |
| APPTHISTLE.COM/BILL (early month) | monthly | $2.49 | 12 | $29.88 | 12/04 |

- I counted insurance, internet and phone because they repeat on a schedule. Drop them if you see them as household bills.
- WARDMOAT appears only once. I call it yearly because of its name.
- "SKIP THIS ROW" is part of the NORVL merchant text. I counted it like any other charge.

**2. Problems**
- **Balance error:** on 10/29, at the PINEFIELD FOODS $84.50 row, the balance should be $3,057.51 but shows $3,000.33. That is $57.18 less, with no transaction to explain it. **Ask your bank about this.**
- **Charged twice, not refunded:** LOCKFERRET took $8.99 twice on 10/19. Ask for it back.
- **Charged twice, refunded:** QUARRYLARK OUTFITTERS took $64.80 twice on 04/16 and returned one on 04/21.
- **Trial became full price:** PHRASEHERON PRO charged $1.00 on 04/20, then $39.99 a month from 05/18.
- **Price rises:**
  - PUCKLANTERN went from $24.99 to $34.99 on 05/21.
  - CHORDWREN went from $10.99 to $11.99 on 07/14.
- **Two plans:** STRATOBIN Basic kept billing after Plus started on 06/22. That is 6 Basic charges, $17.94, since then. Cancel Basic if Plus replaces it.
- **Three APPTHISTLE charges:** $2.49, $6.99 and $14.99 run on separate schedules. Check that you want all three.
- **Unclear names:** check that you recognise ZQXV *SVC 4471, LOCKFERRET and NORVL*AI.
- **Overdrafts:** the account went negative on 03/12 and 08/13, costing $34 each time.
- **Dates:** the file has rows dated up to 12/31/2026, but today's date on my side is 12/26. Check how and when this file was exported.

**3. Bank fees and interest**

| Fee | Count | Total |
|---|---|---|
| Monthly service fee | 12 | $180.00 |
| Overdraft fees | 2 | $68.00 |
| Foreign exchange fees (GLYPHOTTER) | 12 | $7.37 |
| **Total** | 26 | **$255.37** |

I found no returned-payment fees or separate interest charges.

**4. Does it add up?** Every balance follows from the one before except the 10/29 row above.

**Not sure, so left out of the table:** AMPERLOCH ENERGY is a monthly utility bill with a varying amount (12 charges, $1,145.74). Add it if you count utilities. I left out the four SPLITARO*NESTWYN payments because they are instalments.

```json
{
  "rows_read": 587,
  "subscriptions": [
    {"name": "LADLEMOOR MEAL PLAN", "how_often": "weekly", "amount": 48.90, "times_charged": 44, "total_paid": 2151.60, "last_charged": "2026-12-29"},
    {"name": "PALISORE MUTUAL INS PREM", "how_often": "monthly", "amount": 96.40, "times_charged": 12, "total_paid": 1156.80, "last_charged": "2026-12-07"},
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
    {"kind": "does_not_add_up", "name": "PINEFIELD FOODS", "date": "2026-10-29", "amount": 57.18, "note": "Balance shows 3000.33; expected 3057.51"},
    {"kind": "charged_twice", "name": "LOCKFERRET", "date": "2026-10-19", "amount": 8.99, "refunded": false},
    {"kind": "charged_twice", "name": "QUARRYLARK OUTFITTERS #22", "date": "2026-04-16", "amount": 64.80, "refunded": true, "note": "Refunded 2026-04-21"},
    {"kind": "trial_converted", "name": "PHRASEHERON PRO", "date": "2026-05-18", "old_amount": 1.00, "new_amount": 39.99},
    {"kind": "price_rise", "name": "PUCKLANTERN SPORTS", "date": "2026-05-21", "old_amount": 24.99, "new_amount": 34.99},
    {"kind": "price_rise", "name": "CHORDWREN MUSIC", "date": "2026-07-14", "old_amount": 10.99, "new_amount": 11.99},
    {"kind": "two_plans", "name": "STRATOBIN CLOUD", "date": "2026-06-22", "note": "Basic 2.99 and Plus 11.49 both billing"},
    {"kind": "other", "name": "WESTMOOR AUTO REPAIR", "date": "2026-08-14", "amount": 34.00, "note": "Overdraft fee after the balance went negative on 2026-08-13"},
    {"kind": "other", "name": "KELVINBROOK APPLIANCE CTR", "date": "2026-03-13", "amount": 34.00, "note": "Overdraft fee after the balance went negative on 2026-03-12"}
  ],
  "fees": [
    {"type": "account", "count": 12, "total": 180.00},
    {"type": "overdraft", "count": 2, "total": 68.00},
    {"type": "foreign", "count": 12, "total": 7.37}
  ],
  "not_sure": [
    {"name": "AMPERLOCH ENERGY", "note": "Monthly utility bill, varying amount, 12 charges, 1145.74"}
  ]
}
```
