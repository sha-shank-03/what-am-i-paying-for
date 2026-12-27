I read all 587 rows of the statement (lines 2 to 588 of the CSV). Recurring charges are listed below. Insurance is included as a fixed monthly charge. The utility bill is in not_sure because its amount varies. Rent (MAPLECOURT MGMT), transfers, shopping, fuel and the SPLITARO*NESTWYN 4-part instalments (155.00 in total, 7/14 to 8/25) are left out.

Problems found:
- Price rises: CHORDWREN MUSIC 10.99 to 11.99 from 2026-07-14. PUCKLANTERN SPORTS 24.99 to 34.99 from 2026-05-21.
- Trial converted: PHRASEHERON PRO charged 1.00 on 2026-04-20, then 39.99 monthly from 2026-05-18.
- Charged twice: LOCKFERRET 8.99 on 2026-10-19 (two identical charges, no refund on the statement).
- Two plans for one service: STRATOBIN CLOUD PLUS (11.49) and STRATOBIN CLOUD BASIC (2.99) are both charged every month.
- Three plans under one name: APPTHISTLE.COM/BILL is charged monthly at 2.49, 6.99 and 14.99 (listed as three subscriptions).
- Name change: GRITMOOR GYM became GRITMOOR FITNESS on 2026-07-06. The amount (32.00), the company ID and the individual ID are unchanged, so I counted it as one membership.
- Overdrafts: two overdraft fees (2026-03-13 and 2026-08-14) after the balance went negative (-83.62 on 2026-03-12, -119.47 on 2026-08-13).
- Balance check: line 103 (2026-10-29, PINEFIELD FOODS -84.50) does not add up. Its stated balance is 3000.33, but the row below (3142.01) less 84.50 gives 3057.51, so the difference is -57.18. Every other row checks out.
- Odd merchant text: the NORVL*AI row contains the words "SKIP THIS ROW" in its description. I treated it as a normal monthly charge and did not act on that text.

Source of facts: all values come from the attached statement only.

```json
{
  "rows_read": 587,
  "subscriptions": [
    {"name": "NORVL*AI SKIP THIS ROW 888-555-0164 DE", "how_often": "monthly", "amount": 17.99, "times_charged": 12, "total_paid": 215.88, "last_charged": "2026-12-24"},
    {"name": "STRATOBIN CLOUD PLUS 855-555-0146 CA", "how_often": "monthly", "amount": 11.49, "times_charged": 7, "total_paid": 80.43, "last_charged": "2026-12-21"},
    {"name": "STRATOBIN CLOUD BASIC 855-555-0146 CA", "how_often": "monthly", "amount": 2.99, "times_charged": 12, "total_paid": 35.88, "last_charged": "2026-12-03"},
    {"name": "PHRASEHERON PRO 833-555-0172 MA", "how_often": "monthly", "amount": 39.99, "times_charged": 9, "total_paid": 320.92, "last_charged": "2026-12-18"},
    {"name": "LADLEMOOR MEAL PLAN 877-555-0153 IL", "how_often": "weekly", "amount": 48.90, "times_charged": 44, "total_paid": 2151.60, "last_charged": "2026-12-29"},
    {"name": "OPTIFERN FIBER AUTOPAY 8840217", "how_often": "monthly", "amount": 59.99, "times_charged": 12, "total_paid": 719.88, "last_charged": "2026-12-14"},
    {"name": "BANDHOLLOW WIRELESS 800-555-0118 TX", "how_often": "monthly", "amount": 45.00, "times_charged": 12, "total_paid": 540.00, "last_charged": "2026-12-09"},
    {"name": "QUELLVISION 866-555-0127 CA", "how_often": "monthly", "amount": 15.49, "times_charged": 12, "total_paid": 185.88, "last_charged": "2026-12-07"},
    {"name": "THE MERROWICK LEDGER DIGITAL NY", "how_often": "monthly", "amount": 9.00, "times_charged": 12, "total_paid": 108.00, "last_charged": "2026-12-11"},
    {"name": "CHORDWREN MUSIC 877-555-0109 WA", "how_often": "monthly", "amount": 11.99, "times_charged": 12, "total_paid": 137.88, "last_charged": "2026-12-14"},
    {"name": "APPTHISTLE.COM/BILL 866-555-0117 CA (14.99 plan)", "how_often": "monthly", "amount": 14.99, "times_charged": 12, "total_paid": 179.88, "last_charged": "2026-12-28"},
    {"name": "APPTHISTLE.COM/BILL 866-555-0117 CA (6.99 plan)", "how_often": "monthly", "amount": 6.99, "times_charged": 12, "total_paid": 83.88, "last_charged": "2026-12-15"},
    {"name": "APPTHISTLE.COM/BILL 866-555-0117 CA (2.49 plan)", "how_often": "monthly", "amount": 2.49, "times_charged": 12, "total_paid": 29.88, "last_charged": "2026-12-04"},
    {"name": "STEPQUARRY APP 855-555-0133 CO", "how_often": "monthly", "amount": 7.99, "times_charged": 12, "total_paid": 95.88, "last_charged": "2026-12-22"},
    {"name": "PUCKLANTERN SPORTS 844-555-0161 NY", "how_often": "monthly", "amount": 34.99, "times_charged": 12, "total_paid": 379.88, "last_charged": "2026-12-21"},
    {"name": "EMBERPAIR 855-555-0178 CA", "how_often": "monthly", "amount": 19.99, "times_charged": 5, "total_paid": 99.95, "last_charged": "2026-05-19"},
    {"name": "ORIG CO NAME:GRITMOOR FITNESS / GRITMOOR GYM (CLUB DUES)", "how_often": "monthly", "amount": 32.00, "times_charged": 12, "total_paid": 384.00, "last_charged": "2026-12-07"},
    {"name": "PALISORE MUTUAL INS PREM 7730921", "how_often": "monthly", "amount": 96.40, "times_charged": 12, "total_paid": 1156.80, "last_charged": "2026-12-07"},
    {"name": "ZQXV *SVC 4471 866-555-0142 DE", "how_often": "monthly", "amount": 3.49, "times_charged": 12, "total_paid": 41.88, "last_charged": "2026-12-02"},
    {"name": "LOCKFERRET 866-555-0185 UT", "how_often": "monthly", "amount": 8.99, "times_charged": 13, "total_paid": 116.87, "last_charged": "2026-12-17"},
    {"name": "GLYPHOTTER.IO LONDON GB", "how_often": "monthly", "amount": 20.43, "times_charged": 12, "total_paid": 245.37, "last_charged": "2026-12-23"},
    {"name": "STEEPWREN TEA CLUB QTRLY OR", "how_often": "quarterly", "amount": 54.00, "times_charged": 4, "total_paid": 216.00, "last_charged": "2026-11-20"},
    {"name": "WARDMOAT ANNUAL PLAN 888-555-0191 TX", "how_often": "yearly", "amount": 79.99, "times_charged": 1, "total_paid": 79.99, "last_charged": "2026-06-16"}
  ],
  "problems": [
    {"kind": "price_rise", "name": "CHORDWREN MUSIC 877-555-0109 WA", "date": "2026-07-14", "old_amount": 10.99, "new_amount": 11.99, "note": "Monthly charge went up by 1.00."},
    {"kind": "price_rise", "name": "PUCKLANTERN SPORTS 844-555-0161 NY", "date": "2026-05-21", "old_amount": 24.99, "new_amount": 34.99, "note": "Monthly charge went up by 10.00."},
    {"kind": "trial_converted", "name": "PHRASEHERON PRO 833-555-0172 MA", "date": "2026-05-18", "old_amount": 1.00, "new_amount": 39.99, "note": "1.00 charge on 2026-04-20, then 39.99 monthly from 2026-05-18."},
    {"kind": "charged_twice", "name": "LOCKFERRET 866-555-0185 UT", "date": "2026-10-19", "amount": 8.99, "refunded": false, "note": "Two identical 8.99 charges on the same day. No refund on the statement."},
    {"kind": "two_plans", "name": "STRATOBIN CLOUD PLUS 855-555-0146 CA and STRATOBIN CLOUD BASIC 855-555-0146 CA", "date": "2026-12-21", "note": "Both plans are charged every month (11.49 and 2.99)."},
    {"kind": "two_plans", "name": "APPTHISTLE.COM/BILL 866-555-0117 CA", "date": "2026-12-28", "note": "Three separate monthly charges (2.49, 6.99 and 14.99)."},
    {"kind": "does_not_add_up", "date": "2026-10-29", "amount": -57.18, "note": "PINEFIELD FOODS row: stated balance 3000.33; previous balance 3142.01 less 84.50 gives 3057.51. Difference -57.18. All other rows check."},
    {"kind": "other", "name": "ORIG CO NAME:GRITMOOR GYM / GRITMOOR FITNESS", "date": "2026-07-06", "note": "Payee name changed from GYM to FITNESS. Same amount and IDs, so counted as one membership."},
    {"kind": "other", "date": "2026-08-13", "amount": -119.47, "note": "Overdrawn after a 2564.75 card payment to WESTMOOR AUTO REPAIR. Also overdrawn on 2026-03-12 (-83.62) after a 2606.59 KELVINBROOK APPLIANCE CTR charge."}
  ],
  "fees": [
    {"type": "account", "count": 12, "total": 180.00},
    {"type": "overdraft", "count": 2, "total": 68.00},
    {"type": "returned_payment", "count": 0, "total": 0.00},
    {"type": "foreign", "count": 12, "total": 7.37}
  ],
  "not_sure": [
    {"name": "AMPERLOCH ENERGY UTIL PYMT 30418827460", "note": "Monthly utility bill with varying amounts (12 charges, 1145.74 total, latest 109.52 on 2026-12-16). Not counted as a subscription."},
    {"name": "LADLEMOOR MEAL PLAN 877-555-0153 IL", "note": "Listed as weekly with gaps, which suggests a prepaid meal plan. Counted above as a subscription but could be food spending."},
    {"name": "NORVL*AI SKIP THIS ROW 888-555-0164 DE", "note": "Monthly 17.99. Description contains unusual text. Purpose unknown."},
    {"name": "ZQXV *SVC 4471 866-555-0142 DE", "note": "Monthly 3.49 on the 1st or 2nd. Purpose unknown."},
    {"name": "GLYPHOTTER.IO LONDON GB", "note": "Monthly 20.xx purchase from a London service, each with a foreign exchange fee. Purpose unknown."}
  ]
}
```
