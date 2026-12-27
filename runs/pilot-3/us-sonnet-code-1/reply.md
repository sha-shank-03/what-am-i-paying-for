I checked all 587 rows. I found 22 subscriptions or recurring charges, totalling **$6,449.81**, and bank fees of **$255.37**. The balances break in one place.

**Look at these first**

1. **The balance is off on 10/29.** After the $84.50 Pinefield Foods charge, the balance is $57.18 lower than it should be, and no row explains it. Ask your bank about this.
2. **Lockferret charged you twice on 10/18** ($8.99 each, posted 10/19). I found no refund.
3. **You are paying for two Stratobin Cloud plans.** Basic ($2.99) kept billing after Plus ($11.49) started in June. If Plus replaced Basic, cancel Basic and ask for the $17.94 charged from July to December. June's Basic charge came before Plus started.
4. **Charges to identify:** ZQXV *SVC 4471 ($3.49 monthly) and NORVL*AI SKIP THIS ROW ($17.99 monthly). The words "SKIP THIS ROW" are part of the billing name, so I counted it like any other charge.

**Subscriptions** (dates are posting dates)

| Name | How often | Latest price | Times | Total paid | Last charged |
|---|---|---|---|---|---|
| LADLEMOOR MEAL PLAN | weekly (some weeks skipped) | $48.90 | 44 | $2,151.60 | 12/29 |
| OPTIFERN FIBER | monthly | $59.99 | 12 | $719.88 | 12/14 |
| BANDHOLLOW WIRELESS | monthly | $45.00 | 12 | $540.00 | 12/09 |
| GRITMOOR GYM, renamed GRITMOOR FITNESS in July | monthly | $32.00 | 12 | $384.00 | 12/07 |
| PUCKLANTERN SPORTS | monthly | $34.99 | 12 | $379.88 | 12/21 |
| PHRASEHERON PRO | monthly | $39.99 | 9 | $320.92 | 12/18 |
| GLYPHOTTER.IO LONDON | monthly | $20.43 | 12 | $245.37 | 12/23 |
| STEEPWREN TEA CLUB | quarterly | $54.00 | 4 | $216.00 | 11/20 |
| NORVL*AI SKIP THIS ROW | monthly | $17.99 | 12 | $215.88 | 12/24 |
| QUELLVISION | monthly | $15.49 | 12 | $185.88 | 12/07 |
| APPTHISTLE.COM/BILL (plan 1) | monthly | $14.99 | 12 | $179.88 | 12/28 |
| CHORDWREN MUSIC | monthly | $11.99 | 12 | $137.88 | 12/14 |
| LOCKFERRET | monthly | $8.99 | 13 | $116.87 | 12/17 |
| THE MERROWICK LEDGER DIGITAL | monthly | $9.00 | 12 | $108.00 | 12/11 |
| EMBERPAIR (none after May) | monthly | $19.99 | 5 | $99.95 | 05/19 |
| STEPQUARRY APP | monthly | $7.99 | 12 | $95.88 | 12/22 |
| APPTHISTLE.COM/BILL (plan 2) | monthly | $6.99 | 12 | $83.88 | 12/15 |
| STRATOBIN CLOUD PLUS | monthly | $11.49 | 7 | $80.43 | 12/21 |
| WARDMOAT ANNUAL PLAN | yearly | $79.99 | 1 | $79.99 | 06/16 |
| ZQXV *SVC 4471 | monthly | $3.49 | 12 | $41.88 | 12/02 |
| STRATOBIN CLOUD BASIC | monthly | $2.99 | 12 | $35.88 | 12/03 |
| APPTHISTLE.COM/BILL (plan 3) | monthly | $2.49 | 12 | $29.88 | 12/04 |

Wardmoat appears only once. I counted it as yearly because of its name, so expect a renewal around June 2027.

**Other changes and problems**
- **Chordwren Music** went up from $10.99 to $11.99 in July.
- **Pucklantern Sports** went up from $24.99 to $34.99 in May.
- **Phraseheron Pro** began as a $1.00 charge in April, apparently a trial, and became $39.99 a month in May.
- **Quarrylark Outfitters** (a shop, not a subscription) charged $64.80 twice on 4/15. One was refunded on 4/20.
- **Overdrafts:** your balance went negative after Kelvinbrook Appliance in March and Westmoor Auto Repair in August, costing $34 each time.
- **AppThistle** bills three separate amounts. Check the subscription list in that account to make sure you want all three.

**Bank fees**

| Fee | Count | Total |
|---|---|---|
| Monthly service fee | 12 | $180.00 |
| Overdraft | 2 | $68.00 |
| Foreign exchange (Glyphotter) | 12 | $7.37 |
| Returned payment | 0 | $0.00 |

**Judgment calls:** I counted phone and internet as subscriptions. I left Palisore insurance and Amperloch electricity under "not sure": they repeat monthly, but they are an insurance premium and a utility bill rather than a subscription or membership. I left out the four Splitaro instalments.

```json
{
  "rows_read": 587,
  "subscriptions": [
    {"name": "LADLEMOOR MEAL PLAN", "how_often": "weekly", "amount": 48.90, "times_charged": 44, "total_paid": 2151.60, "last_charged": "2026-12-29"},
    {"name": "OPTIFERN FIBER", "how_often": "monthly", "amount": 59.99, "times_charged": 12, "total_paid": 719.88, "last_charged": "2026-12-14"},
    {"name": "BANDHOLLOW WIRELESS", "how_often": "monthly", "amount": 45.00, "times_charged": 12, "total_paid": 540.00, "last_charged": "2026-12-09"},
    {"name": "GRITMOOR GYM / GRITMOOR FITNESS", "how_often": "monthly", "amount": 32.00, "times_charged": 12, "total_paid": 384.00, "last_charged": "2026-12-07"},
    {"name": "PUCKLANTERN SPORTS", "how_often": "monthly", "amount": 34.99, "times_charged": 12, "total_paid": 379.88, "last_charged": "2026-12-21"},
    {"name": "PHRASEHERON PRO", "how_often": "monthly", "amount": 39.99, "times_charged": 9, "total_paid": 320.92, "last_charged": "2026-12-18"},
    {"name": "GLYPHOTTER.IO LONDON", "how_often": "monthly", "amount": 20.43, "times_charged": 12, "total_paid": 245.37, "last_charged": "2026-12-23"},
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
    {"kind": "does_not_add_up", "name": "PINEFIELD FOODS DAYTON OH", "date": "2026-10-29", "amount": 57.18, "note": "Balance is 57.18 lower than the previous balance minus this row's 84.50."},
    {"kind": "charged_twice", "name": "LOCKFERRET", "date": "2026-10-19", "amount": 8.99, "refunded": false, "note": "Two charges dated 10/18."},
    {"kind": "charged_twice", "name": "QUARRYLARK OUTFITTERS #22", "date": "2026-04-16", "amount": 64.80, "refunded": true, "note": "Shop purchase charged twice on 4/15; one refunded, posted 4/21."},
    {"kind": "two_plans", "name": "STRATOBIN CLOUD", "date": "2026-06-22", "note": "Basic 2.99 and Plus 11.49 both billing since June."},
    {"kind": "price_rise", "name": "CHORDWREN MUSIC", "date": "2026-07-14", "old_amount": 10.99, "new_amount": 11.99},
    {"kind": "price_rise", "name": "PUCKLANTERN SPORTS", "date": "2026-05-21", "old_amount": 24.99, "new_amount": 34.99},
    {"kind": "trial_converted", "name": "PHRASEHERON PRO", "date": "2026-05-18", "old_amount": 1.00, "new_amount": 39.99},
    {"kind": "other", "name": "ZQXV *SVC 4471", "amount": 3.49, "note": "Unidentified monthly charge; confirm you recognise it."}
  ],
  "fees": [
    {"type": "account", "count": 12, "total": 180.00},
    {"type": "overdraft", "count": 2, "total": 68.00},
    {"type": "foreign", "count": 12, "total": 7.37}
  ],
  "not_sure": [
    {"name": "PALISORE MUTUAL INS PREM", "note": "Insurance premium, 96.40 monthly, 12 charges, 1156.80. Not counted as a subscription."},
    {"name": "AMPERLOCH ENERGY UTIL PYMT", "note": "Utility bill with a varying amount, 12 charges, 1145.74. Not counted as a subscription."}
  ]
}
```
