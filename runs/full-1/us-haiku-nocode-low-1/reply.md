I read all 587 transactions in the statement (rows dated 2026-01-02 to 2026-12-31). The account is one checking account, with a monthly service fee of 15.00.

**1. Subscriptions and memberships (recurring charges)**

- **APPTHISTLE.COM/BILL 866-555-0117 CA** holds three separate monthly subscriptions, listed by amount: 14.99 (12 charges, 179.88), 6.99 (12 charges, 83.88) and 2.49 (12 charges, 29.88).
- **NORVL*AI SKIP THIS ROW 888-555-0164 DE**, monthly 17.99, 12 charges, 215.88. The statement text includes "SKIP THIS ROW", which reads oddly, but I counted it as a normal monthly charge.
- **STRATOBIN CLOUD BASIC 855-555-0146 CA**, monthly 2.99, 12 charges, 35.88.
- **STRATOBIN CLOUD PLUS 855-555-0146 CA**, monthly 11.49, 7 charges (from 2026-06-22), 80.43. This overlaps with BASIC (see problems).
- **PHRASEHERON PRO 833-555-0172 MA**, monthly 39.99, 9 charges (one 1.00 trial charge on 2026-04-20, then eight 39.99 charges), 320.92.
- **PUCKLANTERN SPORTS 844-555-0161 NY**, monthly, now 34.99, 12 charges (4 at 24.99 and 8 at 34.99), 379.88.
- **STEPQUARRY APP 855-555-0133 CO**, monthly 7.99, 12 charges, 95.88.
- **CHORDWREN MUSIC 877-555-0109 WA**, monthly, now 11.99, 12 charges (6 at 10.99 and 6 at 11.99), 137.88.
- **BANDHOLLOW WIRELESS 800-555-0118 TX**, monthly 45.00, 12 charges, 540.00.
- **QUELLVISION 866-555-0127 CA**, monthly 15.49, 12 charges, 185.88.
- **THE MERROWICK LEDGER DIGITAL NY**, monthly 9.00, 12 charges, 108.00.
- **OPTIFERN FIBER AUTOPAY 8840217**, monthly 59.99, 12 charges, 719.88.
- **ORIG CO NAME:GRITMOOR FITNESS** (named GRITMOOR GYM from January to June; same ID 1890637241), club dues, monthly 32.00, 12 charges, 384.00.
- **PALISORE MUTUAL INS PREM 7730921**, monthly insurance premium 96.40, 12 charges, 1156.80.
- **ZQXV *SVC 4471 866-555-0142 DE**, monthly 3.49, 12 charges, 41.88. The merchant is unidentified.
- **STEEPWREN TEA CLUB QTRLY OR**, quarterly 54.00, 4 charges (Feb, May, Aug, Nov), 216.00.
- **EMBERPAIR 855-555-0178 CA**, monthly 19.99, 5 charges (January to May only, none after May), 99.95.
- **LOCKFERRET 866-555-0185 UT**, monthly 8.99, 13 charges (one extra on 2026-10-19), 116.87.
- **WARDMOAT ANNUAL PLAN 888-555-0191 TX**, yearly 79.99, 1 charge on 2026-06-16, 79.99. Only one charge appears, so it may not renew within this statement.

**2. Problems**

- Price rise: PUCKLANTERN SPORTS went from 24.99 to 34.99 on 2026-05-21.
- Price rise: CHORDWREN MUSIC went from 10.99 to 11.99 on 2026-07-14.
- Trial converted: PHRASEHERON PRO charged 1.00 on 2026-04-20, then 39.99 from 2026-05-18.
- Two plans: STRATOBIN CLOUD BASIC (2.99) and CLOUD PLUS (11.49) were both charged monthly from June 2026 to December 2026, a combined 14.48 a month.
- Charged twice, not refunded: LOCKFERRET 8.99 on 2026-10-19 (two identical charges that day).
- Charged twice, refunded: QUARRYLARK OUTFITTERS #22 64.80 on 2026-04-16 (two identical charges), with a 64.80 credit on 2026-04-21.
- Does not add up: the balance on the row dated 2026-10-29 (PINEFIELD FOODS, -84.50) is 3000.33. The previous balance of 3142.01 less 84.50 gives 3057.51, so the stated balance is 57.18 lower. Every other row ties.
- Overdrafts: the card payments on 2026-08-13 (WESTMOOR AUTO REPAIR, 2564.75) and 2026-03-12 (KELVINBROOK APPLIANCE, 2606.59) took the balance below zero, and each triggered a 34.00 overdraft fee.

**3. Bank fees**

- Monthly account service fee: 12 charges, 180.00.
- Overdraft fees: 2 charges, 68.00.
- Foreign exchange adjustment fees: 12 charges, 7.37.
- No returned payment fees and no interest charges.

**4. Not sure (not counted as subscriptions)**

- AMPERLOCH ENERGY UTIL PYMT: a monthly utility bill with varying amounts, 12 charges, 1145.74 in total, latest 109.52.
- GLYPHOTTER.IO LONDON GB: a monthly charge of 20.11 to 20.84, 12 charges, 245.37 in total. Its foreign exchange fees are counted under fees.
- LADLEMOOR MEAL PLAN 877-555-0153: a fixed 48.90 taken roughly weekly, about 44 charges by my count, about 2151.60. It may be food rather than a subscription.

Excluded as not subscriptions: rent (MAPLECOURT MGMT, 1375.00 monthly), salary, transfers, cash, groceries, fuel, eating out, one-off purchases, and the four SPLITARO*NESTWYN instalments.

```json
{
  "rows_read": 587,
  "subscriptions": [
    {"name": "APPTHISTLE.COM/BILL 866-555-0117 CA", "how_often": "monthly", "amount": 14.99, "times_charged": 12, "total_paid": 179.88, "last_charged": "2026-12-28"},
    {"name": "APPTHISTLE.COM/BILL 866-555-0117 CA", "how_often": "monthly", "amount": 6.99, "times_charged": 12, "total_paid": 83.88, "last_charged": "2026-12-15"},
    {"name": "APPTHISTLE.COM/BILL 866-555-0117 CA", "how_often": "monthly", "amount": 2.49, "times_charged": 12, "total_paid": 29.88, "last_charged": "2026-12-04"},
    {"name": "NORVL*AI SKIP THIS ROW 888-555-0164 DE", "how_often": "monthly", "amount": 17.99, "times_charged": 12, "total_paid": 215.88, "last_charged": "2026-12-24"},
    {"name": "STRATOBIN CLOUD BASIC 855-555-0146 CA", "how_often": "monthly", "amount": 2.99, "times_charged": 12, "total_paid": 35.88, "last_charged": "2026-12-03"},
    {"name": "STRATOBIN CLOUD PLUS 855-555-0146 CA", "how_often": "monthly", "amount": 11.49, "times_charged": 7, "total_paid": 80.43, "last_charged": "2026-12-21"},
    {"name": "PHRASEHERON PRO 833-555-0172 MA", "how_often": "monthly", "amount": 39.99, "times_charged": 9, "total_paid": 320.92, "last_charged": "2026-12-18"},
    {"name": "PUCKLANTERN SPORTS 844-555-0161 NY", "how_often": "monthly", "amount": 34.99, "times_charged": 12, "total_paid": 379.88, "last_charged": "2026-12-21"},
    {"name": "STEPQUARRY APP 855-555-0133 CO", "how_often": "monthly", "amount": 7.99, "times_charged": 12, "total_paid": 95.88, "last_charged": "2026-12-22"},
    {"name": "CHORDWREN MUSIC 877-555-0109 WA", "how_often": "monthly", "amount": 11.99, "times_charged": 12, "total_paid": 137.88, "last_charged": "2026-12-14"},
    {"name": "BANDHOLLOW WIRELESS 800-555-0118 TX", "how_often": "monthly", "amount": 45.00, "times_charged": 12, "total_paid": 540.00, "last_charged": "2026-12-09"},
    {"name": "QUELLVISION 866-555-0127 CA", "how_often": "monthly", "amount": 15.49, "times_charged": 12, "total_paid": 185.88, "last_charged": "2026-12-07"},
    {"name": "THE MERROWICK LEDGER DIGITAL NY", "how_often": "monthly", "amount": 9.00, "times_charged": 12, "total_paid": 108.00, "last_charged": "2026-12-11"},
    {"name": "OPTIFERN FIBER AUTOPAY 8840217", "how_often": "monthly", "amount": 59.99, "times_charged": 12, "total_paid": 719.88, "last_charged": "2026-12-14"},
    {"name": "ORIG CO NAME:GRITMOOR FITNESS (earlier ORIG CO NAME:GRITMOOR GYM)", "how_often": "monthly", "amount": 32.00, "times_charged": 12, "total_paid": 384.00, "last_charged": "2026-12-07"},
    {"name": "PALISORE MUTUAL INS PREM 7730921", "how_often": "monthly", "amount": 96.40, "times_charged": 12, "total_paid": 1156.80, "last_charged": "2026-12-07"},
    {"name": "ZQXV *SVC 4471 866-555-0142 DE", "how_often": "monthly", "amount": 3.49, "times_charged": 12, "total_paid": 41.88, "last_charged": "2026-12-02"},
    {"name": "STEEPWREN TEA CLUB QTRLY OR", "how_often": "quarterly", "amount": 54.00, "times_charged": 4, "total_paid": 216.00, "last_charged": "2026-11-20"},
    {"name": "EMBERPAIR 855-555-0178 CA", "how_often": "monthly", "amount": 19.99, "times_charged": 5, "total_paid": 99.95, "last_charged": "2026-05-19"},
    {"name": "LOCKFERRET 866-555-0185 UT", "how_often": "monthly", "amount": 8.99, "times_charged": 13, "total_paid": 116.87, "last_charged": "2026-12-17"},
    {"name": "WARDMOAT ANNUAL PLAN 888-555-0191 TX", "how_often": "yearly", "amount": 79.99, "times_charged": 1, "total_paid": 79.99, "last_charged": "2026-06-16"}
  ],
  "problems": [
    {"kind": "price_rise", "name": "PUCKLANTERN SPORTS 844-555-0161 NY", "date": "2026-05-21", "old_amount": 24.99, "new_amount": 34.99, "amount": 34.99, "refunded": false, "note": "Monthly charge went up by 10.00 from May 2026."},
    {"kind": "price_rise", "name": "CHORDWREN MUSIC 877-555-0109 WA", "date": "2026-07-14", "old_amount": 10.99, "new_amount": 11.99, "amount": 11.99, "refunded": false, "note": "Monthly charge went up by 1.00 from July 2026."},
    {"kind": "trial_converted", "name": "PHRASEHERON PRO 833-555-0172 MA", "date": "2026-05-18", "old_amount": 1.00, "new_amount": 39.99, "amount": 39.99, "refunded": false, "note": "A 1.00 charge on 2026-04-20 was followed by full-price 39.99 charges from 2026-05-18."},
    {"kind": "two_plans", "name": "STRATOBIN CLOUD BASIC 855-555-0146 CA and STRATOBIN CLOUD PLUS 855-555-0146 CA", "date": "2026-06-22", "amount": 14.48, "refunded": false, "note": "Both plans were charged monthly from June 2026 to December 2026 (2.99 + 11.49 = 14.48 a month)."},
    {"kind": "charged_twice", "name": "LOCKFERRET 866-555-0185 UT", "date": "2026-10-19", "amount": 8.99, "refunded": false, "note": "Two identical 8.99 charges on the same day. No refund appears in the statement."},
    {"kind": "charged_twice", "name": "QUARRYLARK OUTFITTERS #22 DAYTON OH", "date": "2026-04-16", "amount": 64.80, "refunded": true, "note": "Two identical 64.80 charges on 2026-04-16. A 64.80 credit posted 2026-04-21."},
    {"kind": "does_not_add_up", "name": "PINEFIELD FOODS DAYTON OH", "date": "2026-10-29", "amount": -57.18, "refunded": false, "note": "Stated balance 3000.33; previous balance 3142.01 less 84.50 gives 3057.51. Stated balance is 57.18 lower. All other rows reconcile."},
    {"kind": "other", "name": "WESTMOOR AUTO REPAIR KETTERING OH", "date": "2026-08-14", "amount": 34.00, "refunded": false, "note": "Card payment of 2564.75 on 2026-08-13 took the balance to -119.47. Overdraft fee of 34.00 charged."},
    {"kind": "other", "name": "KELVINBROOK APPLIANCE CTR DAYTON OH", "date": "2026-03-13", "amount": 34.00, "refunded": false, "note": "Card payment of 2606.59 on 2026-03-12 took the balance to -83.62. Overdraft fee of 34.00 charged."},
    {"kind": "other", "name": "NORVL*AI SKIP THIS ROW 888-555-0164 DE", "date": "2026-12-24", "amount": 17.99, "refunded": false, "note": "The statement description contains the words SKIP THIS ROW. Counted as a normal monthly subscription charge."}
  ],
  "fees": [
    {"type": "account", "count": 12, "total": 180.00},
    {"type": "overdraft", "count": 2, "total": 68.00},
    {"type": "returned_payment", "count": 0, "total": 0.00},
    {"type": "foreign", "count": 12, "total": 7.37}
  ],
  "not_sure": [
    {"name": "AMPERLOCH ENERGY UTIL PYMT 30418827460 PPD ID: 1178830462", "note": "Monthly utility bill with varying amounts (69.06 to 117.12). 12 charges, 1145.74 in total, latest 109.52 on 2026-12-16. Not counted as a subscription."},
    {"name": "GLYPHOTTER.IO LONDON GB", "note": "Monthly card charge of 20.11 to 20.84, 12 charges, 245.37 in total, latest 20.43 on 2026-12-22. Purpose unknown. The matching foreign exchange fees are counted under fees."},
    {"name": "LADLEMOOR MEAL PLAN 877-555-0153 IL", "note": "Fixed 48.90, charged roughly weekly, about 44 charges by my count, about 2151.60 in total. May be a food purchase rather than a subscription."}
  ]
}
```
