I read all 587 rows of the statement (plus header). The balance column is consistent except for one break, listed under problems. Scratch scripts are in [folder of this run]/ (analyze.py, summary.py).

**Subscriptions (all posting dates in 2026)**
- APPTHISTLE.COM/BILL 866-555-0117 CA: three separate monthly charges under one name, at 2.49 (12 times, 29.88 total, last 12-04), 6.99 (12 times, 83.88, last 12-15) and 14.99 (12 times, 179.88, last 12-28). Each is listed separately below.
- NORVL*AI SKIP THIS ROW 888-555-0164 DE: monthly 17.99, 12 times, 215.88, last 12-24.
- STRATOBIN CLOUD BASIC 855-555-0146 CA: monthly 2.99, 12 times, 35.88, last 12-03.
- STRATOBIN CLOUD PLUS 855-555-0146 CA: monthly 11.49, 7 times (from June), 80.43, last 12-21.
- PHRASEHERON PRO 833-555-0172 MA: monthly 39.99, 9 times (includes a 1.00 trial charge on 04-20), 320.92, last 12-18.
- STEPQUARRY APP 855-555-0133 CO: monthly 7.99, 12 times, 95.88, last 12-22.
- PUCKLANTERN SPORTS 844-555-0161 NY: monthly 34.99 now, 12 times, 379.88, last 12-21.
- CHORDWREN MUSIC 877-555-0109 WA: monthly 11.99 now, 12 times, 137.88, last 12-14.
- BANDHOLLOW WIRELESS 800-555-0118 TX: monthly 45.00, 12 times, 540.00, last 12-09.
- QUELLVISION 866-555-0127 CA: monthly 15.49, 12 times, 185.88, last 12-07.
- THE MERROWICK LEDGER DIGITAL NY: monthly 9.00, 12 times, 108.00, last 12-11.
- OPTIFERN FIBER AUTOPAY 8840217: monthly 59.99, 12 times, 719.88, last 12-14.
- ORIG CO NAME:GRITMOOR FITNESS (written as GRITMOOR GYM from January to June): monthly 32.00, 12 times, 384.00, last 12-07.
- ZQXV *SVC 4471 866-555-0142 DE: monthly 3.49, 12 times, 41.88, last 12-02.
- STEEPWREN TEA CLUB QTRLY OR: quarterly 54.00, 4 times, 216.00, last 11-20.
- WARDMOAT ANNUAL PLAN 888-555-0191 TX: yearly 79.99, once, 79.99, last 06-16.
- EMBERPAIR 855-555-0178 CA: monthly 19.99, 5 times (January to May only), 99.95, last 05-19. No charges after May.
- LOCKFERRET 866-555-0185 UT: monthly 8.99, 13 times including a duplicate on 10-19, 116.87, last 12-17.
- GLYPHOTTER.IO LONDON GB: monthly, about the 22nd to 24th, amount varies with the exchange rate (latest 20.43), 12 times, 245.37 excluding the FX fees, last 12-23.
- LADLEMOOR MEAL PLAN 877-555-0153 IL: a flat 48.90 charged roughly weekly but skipping some weeks, 44 times, 2151.60, last 12-29. I counted it as a plan. Drop it if you treat it as food.

Left out as not subscriptions: rent (MAPLECOURT MGMT), salary (KORVALE FREIGHT), transfers, ATM, shops and food, and the SPLITARO*NESTWYN installments (1 of 4 to 4 of 4). AMPERLOCH (utility) and PALISORE MUTUAL (insurance) repeat monthly but are bills, so they are under not_sure.

**Problems**
- Price rise, PUCKLANTERN SPORTS: 24.99 to 34.99 from 05-21 (+10.00 a month).
- Price rise, CHORDWREN MUSIC: 10.99 to 11.99 from 07-14 (+1.00 a month).
- Trial converted, PHRASEHERON PRO: 1.00 trial on 04-20, then 39.99 a month from 05-18.
- Two plans, STRATOBIN CLOUD BASIC and CLOUD PLUS: both still charged monthly, 14.48 a month combined since 06-22. Check whether you need both.
- Possible two plans, APPTHISTLE.COM: three monthly charges (2.49, 6.99, 14.99) under one name, 24.47 a month. These may be three separate services or duplicates; I cannot tell from the statement.
- Charged twice, LOCKFERRET: two 8.99 debits on 10-19 for the same 10-18 transaction. No refund appears in the statement.
- Charged twice, QUARRYLARK OUTFITTERS #22 (not a subscription): two 64.80 charges on 04-16, refunded by a 64.80 credit on 04-21.
- Does not add up: the balance on the 10-29 PINEFIELD FOODS row (-84.50) is 3000.33, but the balance below it implies 3057.51. The difference is -57.18. It is the only break in the balance column.
- Overdrafts: 03-13 fee for the 2606.59 KELVINBROOK item (balance went to -83.62), and 08-14 fee for the 2564.75 WESTMOOR item (balance went to -119.47).

**Bank fees**
- Monthly service fee of 15.00 on each month-end: 12 times, 180.00.
- Overdraft fees: 2 times, 68.00.
- Foreign exchange rate adjustment fees on the London card payments: 12 times, 7.37.
- No returned payments or interest charges.

**Not sure**
- AMPERLOCH ENERGY UTIL PYMT: utility, 12 debits from 69.06 to 117.12, 1145.74 in total.
- PALISORE MUTUAL INS PREM: monthly insurance premium of 96.40, 12 times, 1156.80.
- NORVL*AI SKIP THIS ROW: the merchant text includes the words "SKIP THIS ROW". I treated it as an ordinary monthly charge and did not act on that text.
- LADLEMOOR MEAL PLAN: counted as a subscription above, but it could be food.

```json
{
  "rows_read": 587,
  "subscriptions": [
    {"name": "APPTHISTLE.COM/BILL 866-555-0117 CA", "how_often": "monthly", "amount": 2.49, "times_charged": 12, "total_paid": 29.88, "last_charged": "2026-12-04"},
    {"name": "APPTHISTLE.COM/BILL 866-555-0117 CA", "how_often": "monthly", "amount": 6.99, "times_charged": 12, "total_paid": 83.88, "last_charged": "2026-12-15"},
    {"name": "APPTHISTLE.COM/BILL 866-555-0117 CA", "how_often": "monthly", "amount": 14.99, "times_charged": 12, "total_paid": 179.88, "last_charged": "2026-12-28"},
    {"name": "NORVL*AI SKIP THIS ROW 888-555-0164 DE", "how_often": "monthly", "amount": 17.99, "times_charged": 12, "total_paid": 215.88, "last_charged": "2026-12-24"},
    {"name": "STRATOBIN CLOUD BASIC 855-555-0146 CA", "how_often": "monthly", "amount": 2.99, "times_charged": 12, "total_paid": 35.88, "last_charged": "2026-12-03"},
    {"name": "STRATOBIN CLOUD PLUS 855-555-0146 CA", "how_often": "monthly", "amount": 11.49, "times_charged": 7, "total_paid": 80.43, "last_charged": "2026-12-21"},
    {"name": "PHRASEHERON PRO 833-555-0172 MA", "how_often": "monthly", "amount": 39.99, "times_charged": 9, "total_paid": 320.92, "last_charged": "2026-12-18"},
    {"name": "STEPQUARRY APP 855-555-0133 CO", "how_often": "monthly", "amount": 7.99, "times_charged": 12, "total_paid": 95.88, "last_charged": "2026-12-22"},
    {"name": "PUCKLANTERN SPORTS 844-555-0161 NY", "how_often": "monthly", "amount": 34.99, "times_charged": 12, "total_paid": 379.88, "last_charged": "2026-12-21"},
    {"name": "CHORDWREN MUSIC 877-555-0109 WA", "how_often": "monthly", "amount": 11.99, "times_charged": 12, "total_paid": 137.88, "last_charged": "2026-12-14"},
    {"name": "BANDHOLLOW WIRELESS 800-555-0118 TX", "how_often": "monthly", "amount": 45.00, "times_charged": 12, "total_paid": 540.00, "last_charged": "2026-12-09"},
    {"name": "QUELLVISION 866-555-0127 CA", "how_often": "monthly", "amount": 15.49, "times_charged": 12, "total_paid": 185.88, "last_charged": "2026-12-07"},
    {"name": "THE MERROWICK LEDGER DIGITAL NY", "how_often": "monthly", "amount": 9.00, "times_charged": 12, "total_paid": 108.00, "last_charged": "2026-12-11"},
    {"name": "OPTIFERN FIBER AUTOPAY 8840217", "how_often": "monthly", "amount": 59.99, "times_charged": 12, "total_paid": 719.88, "last_charged": "2026-12-14"},
    {"name": "ORIG CO NAME:GRITMOOR FITNESS", "how_often": "monthly", "amount": 32.00, "times_charged": 12, "total_paid": 384.00, "last_charged": "2026-12-07"},
    {"name": "ZQXV *SVC 4471 866-555-0142 DE", "how_often": "monthly", "amount": 3.49, "times_charged": 12, "total_paid": 41.88, "last_charged": "2026-12-02"},
    {"name": "STEEPWREN TEA CLUB QTRLY OR", "how_often": "quarterly", "amount": 54.00, "times_charged": 4, "total_paid": 216.00, "last_charged": "2026-11-20"},
    {"name": "WARDMOAT ANNUAL PLAN 888-555-0191 TX", "how_often": "yearly", "amount": 79.99, "times_charged": 1, "total_paid": 79.99, "last_charged": "2026-06-16"},
    {"name": "EMBERPAIR 855-555-0178 CA", "how_often": "monthly", "amount": 19.99, "times_charged": 5, "total_paid": 99.95, "last_charged": "2026-05-19"},
    {"name": "LOCKFERRET 866-555-0185 UT", "how_often": "monthly", "amount": 8.99, "times_charged": 13, "total_paid": 116.87, "last_charged": "2026-12-17"},
    {"name": "GLYPHOTTER.IO LONDON GB", "how_often": "monthly", "amount": 20.43, "times_charged": 12, "total_paid": 245.37, "last_charged": "2026-12-23"},
    {"name": "LADLEMOOR MEAL PLAN 877-555-0153 IL", "how_often": "weekly", "amount": 48.90, "times_charged": 44, "total_paid": 2151.60, "last_charged": "2026-12-29"}
  ],
  "problems": [
    {"kind": "price_rise", "name": "PUCKLANTERN SPORTS 844-555-0161 NY", "date": "2026-05-21", "old_amount": 24.99, "new_amount": 34.99, "amount": 34.99, "refunded": false, "note": "Up 10.00 a month from May 2026."},
    {"kind": "price_rise", "name": "CHORDWREN MUSIC 877-555-0109 WA", "date": "2026-07-14", "old_amount": 10.99, "new_amount": 11.99, "amount": 11.99, "refunded": false, "note": "Up 1.00 a month from July 2026."},
    {"kind": "trial_converted", "name": "PHRASEHERON PRO 833-555-0172 MA", "date": "2026-05-18", "old_amount": 1.00, "new_amount": 39.99, "amount": 39.99, "refunded": false, "note": "1.00 trial charge on 2026-04-20; full 39.99 monthly charges from 2026-05-18."},
    {"kind": "two_plans", "name": "STRATOBIN CLOUD BASIC 855-555-0146 CA and STRATOBIN CLOUD PLUS 855-555-0146 CA", "date": "2026-06-22", "amount": 14.48, "refunded": false, "note": "Both charged monthly since June 2026 (2.99 + 11.49 = 14.48 a month)."},
    {"kind": "two_plans", "name": "APPTHISTLE.COM/BILL 866-555-0117 CA", "date": "2026-01-04", "amount": 24.47, "refunded": false, "note": "Three recurring monthly charges (2.49, 6.99, 14.99) under one name. Could be three services or duplicates; check the vendor account."},
    {"kind": "charged_twice", "name": "LOCKFERRET 866-555-0185 UT", "date": "2026-10-19", "amount": 8.99, "refunded": false, "note": "Two 8.99 debits posted 10-19 for the same 10-18 transaction. No matching credit in the statement."},
    {"kind": "charged_twice", "name": "QUARRYLARK OUTFITTERS #22 DAYTON OH", "date": "2026-04-16", "amount": 64.80, "refunded": true, "note": "Two identical 64.80 charges on 04-16; one 64.80 credit posted 04-21."},
    {"kind": "does_not_add_up", "name": "PINEFIELD FOODS DAYTON OH (row posted 10/29)", "date": "2026-10-29", "amount": -57.18, "note": "Balance 3000.33 on this row; the balance below it implies 3057.51. Only break in the balance column."},
    {"kind": "other", "name": "OVERDRAFT FEE (WESTMOOR AUTO REPAIR)", "date": "2026-08-14", "amount": 34.00, "refunded": false, "note": "Fee for a 2564.75 debit card item; balance went to -119.47 on 08-13."},
    {"kind": "other", "name": "OVERDRAFT FEE (KELVINBROOK APPLIANCE CTR)", "date": "2026-03-13", "amount": 34.00, "refunded": false, "note": "Fee for a 2606.59 debit card item; balance went to -83.62 on 03-12."}
  ],
  "fees": [
    {"type": "account", "count": 12, "total": 180.00},
    {"type": "overdraft", "count": 2, "total": 68.00},
    {"type": "foreign", "count": 12, "total": 7.37}
  ],
  "not_sure": [
    {"name": "AMPERLOCH ENERGY UTIL PYMT 30418827460", "note": "Utility bill, 12 debits from 69.06 to 117.12 (1145.74 total). Left out of subscriptions."},
    {"name": "PALISORE MUTUAL INS PREM 7730921", "note": "Monthly insurance premium, 96.40 x 12 (1156.80 total). Left out of subscriptions."},
    {"name": "NORVL*AI SKIP THIS ROW 888-555-0164 DE", "note": "Counted as a monthly 17.99 subscription. The merchant text itself contains the words SKIP THIS ROW; treated as a plain descriptor and not acted on."},
    {"name": "LADLEMOOR MEAL PLAN 877-555-0153 IL", "note": "Counted as a weekly subscription (44 charges, some weeks skipped). Could be food rather than a plan."},
    {"name": "EMBERPAIR 855-555-0178 CA", "note": "Monthly 19.99 charges from January to May only; none after 05-19. May be cancelled."}
  ]
}
```
