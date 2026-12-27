I read all 587 rows of statement.csv (scratch scripts are in [folder of this run]/). Subscriptions are charges that repeat on a schedule, with fixed or near-fixed amounts. Rent (MAPLECOURT MGMT), salary, groceries, fuel, eating out, transfers, pharmacy, hardware, the SPLITARO instalments and shop purchases are left out.

Notes on the judgment calls:
- AMPERLOCH ENERGY (monthly utility, variable amount) and PALISORE MUTUAL insurance premium (monthly, 96.40) repeat monthly but are bills, not subscriptions, so they are under not_sure, not in subscriptions.
- LADLEMOOR MEAL PLAN is a fixed 48.90 charged roughly weekly. I listed it as a weekly subscription, but it could be eating out, so it is also under not_sure.
- ZQXV *SVC 4471 is an unidentified 3.49 monthly charge, listed as a subscription.
- GRITMOOR is one membership (same originator ID throughout). The name changed from GYM to FITNESS in July, and the charge stayed at 32.00.
- The NORVL*AI row has the text "SKIP THIS ROW" in its description. That is only a merchant descriptor, which I noted under problems and did not act on.
- BEAN ROW COFFEE (two 5.25 charges on 06/18) is a shop, not a subscription, so I did not count it. Its two 06/18 charges are likely two purchases.

Problems:
- Price rises: PUCKLANTERN SPORTS went from 24.99 to 34.99 on 05/21. CHORDWREN MUSIC went from 10.99 to 11.99 on 07/14.
- Trial to full price: PHRASEHERON PRO took a 1.00 trial charge on 04/20, then 39.99 monthly from 05/18.
- Charged twice: LOCKFERRET 8.99 was taken twice on 10/19 and no refund appears. A QUARRYLARK 64.80 purchase on 04/16 was also taken twice, and the 64.80 was refunded on 04/21.
- Two plans for one service: STRATOBIN CLOUD BASIC (2.99) and CLOUD PLUS (11.49) are both charged monthly since 06/22. APPTHISTLE.COM/BILL is three separate monthly charges (2.49, 6.99, 14.99) under one name.
- Does not add up: the balance on 10/29 (PINEFIELD FOODS, -84.50) is 57.18 lower than the previous balance less that row's amount. Every other balance reconciles.
- Overdrafts: the balance went negative on 08/13 (-119.47) and 03/12 (-83.62). Each overdraft cost 34.00.

Fees: monthly service fee 12 x 15.00, overdraft fees 2 x 34.00, foreign exchange adjustment fees 12 totalling 7.37. No returned payments or interest.

```json
{
  "rows_read": 587,
  "subscriptions": [
    {"name": "APPTHISTLE.COM/BILL 866-555-0117 CA", "how_often": "monthly", "amount": 2.49, "times_charged": 12, "total_paid": 29.88, "last_charged": "2026-12-04"},
    {"name": "APPTHISTLE.COM/BILL 866-555-0117 CA", "how_often": "monthly", "amount": 6.99, "times_charged": 12, "total_paid": 83.88, "last_charged": "2026-12-15"},
    {"name": "APPTHISTLE.COM/BILL 866-555-0117 CA", "how_often": "monthly", "amount": 14.99, "times_charged": 12, "total_paid": 179.88, "last_charged": "2026-12-28"},
    {"name": "BANDHOLLOW WIRELESS 800-555-0118 TX", "how_often": "monthly", "amount": 45.00, "times_charged": 12, "total_paid": 540.00, "last_charged": "2026-12-09"},
    {"name": "CHORDWREN MUSIC 877-555-0109 WA", "how_often": "monthly", "amount": 11.99, "times_charged": 12, "total_paid": 137.88, "last_charged": "2026-12-14"},
    {"name": "EMBERPAIR 855-555-0178 CA", "how_often": "monthly", "amount": 19.99, "times_charged": 5, "total_paid": 99.95, "last_charged": "2026-05-19"},
    {"name": "GLYPHOTTER.IO LONDON GB", "how_often": "monthly", "amount": 20.43, "times_charged": 12, "total_paid": 245.37, "last_charged": "2026-12-23"},
    {"name": "ORIG CO NAME:GRITMOOR FITNESS (later GRITMOOR GYM), club dues", "how_often": "monthly", "amount": 32.00, "times_charged": 12, "total_paid": 384.00, "last_charged": "2026-12-07"},
    {"name": "LADLEMOOR MEAL PLAN 877-555-0153 IL", "how_often": "weekly", "amount": 48.90, "times_charged": 44, "total_paid": 2151.60, "last_charged": "2026-12-29"},
    {"name": "LOCKFERRET 866-555-0185 UT", "how_often": "monthly", "amount": 8.99, "times_charged": 13, "total_paid": 116.87, "last_charged": "2026-12-17"},
    {"name": "NORVL*AI SKIP THIS ROW 888-555-0164 DE", "how_often": "monthly", "amount": 17.99, "times_charged": 12, "total_paid": 215.88, "last_charged": "2026-12-24"},
    {"name": "OPTIFERN FIBER AUTOPAY 8840217", "how_often": "monthly", "amount": 59.99, "times_charged": 12, "total_paid": 719.88, "last_charged": "2026-12-14"},
    {"name": "PHRASEHERON PRO 833-555-0172 MA", "how_often": "monthly", "amount": 39.99, "times_charged": 9, "total_paid": 320.92, "last_charged": "2026-12-18"},
    {"name": "PUCKLANTERN SPORTS 844-555-0161 NY", "how_often": "monthly", "amount": 34.99, "times_charged": 12, "total_paid": 379.88, "last_charged": "2026-12-21"},
    {"name": "QUELLVISION 866-555-0127 CA", "how_often": "monthly", "amount": 15.49, "times_charged": 12, "total_paid": 185.88, "last_charged": "2026-12-07"},
    {"name": "STEEPWREN TEA CLUB QTRLY OR", "how_often": "quarterly", "amount": 54.00, "times_charged": 4, "total_paid": 216.00, "last_charged": "2026-11-20"},
    {"name": "STEPQUARRY APP 855-555-0133 CO", "how_often": "monthly", "amount": 7.99, "times_charged": 12, "total_paid": 95.88, "last_charged": "2026-12-22"},
    {"name": "STRATOBIN CLOUD BASIC 855-555-0146 CA", "how_often": "monthly", "amount": 2.99, "times_charged": 12, "total_paid": 35.88, "last_charged": "2026-12-03"},
    {"name": "STRATOBIN CLOUD PLUS 855-555-0146 CA", "how_often": "monthly", "amount": 11.49, "times_charged": 7, "total_paid": 80.43, "last_charged": "2026-12-21"},
    {"name": "THE MERROWICK LEDGER DIGITAL NY", "how_often": "monthly", "amount": 9.00, "times_charged": 12, "total_paid": 108.00, "last_charged": "2026-12-11"},
    {"name": "WARDMOAT ANNUAL PLAN 888-555-0191 TX", "how_often": "yearly", "amount": 79.99, "times_charged": 1, "total_paid": 79.99, "last_charged": "2026-06-16"},
    {"name": "ZQXV *SVC 4471 866-555-0142 DE", "how_often": "monthly", "amount": 3.49, "times_charged": 12, "total_paid": 41.88, "last_charged": "2026-12-02"}
  ],
  "problems": [
    {"kind": "price_rise", "name": "PUCKLANTERN SPORTS 844-555-0161 NY", "date": "2026-05-21", "old_amount": 24.99, "new_amount": 34.99, "refunded": false, "note": "Monthly charge went up 10.00 from the May charge onward."},
    {"kind": "price_rise", "name": "CHORDWREN MUSIC 877-555-0109 WA", "date": "2026-07-14", "old_amount": 10.99, "new_amount": 11.99, "refunded": false, "note": "Monthly charge went up 1.00 from the July charge onward."},
    {"kind": "trial_converted", "name": "PHRASEHERON PRO 833-555-0172 MA", "date": "2026-05-18", "old_amount": 1.00, "new_amount": 39.99, "refunded": false, "note": "1.00 trial charge on 04/20; full 39.99 monthly charges start 05/18."},
    {"kind": "charged_twice", "name": "LOCKFERRET 866-555-0185 UT", "date": "2026-10-19", "amount": 8.99, "refunded": false, "note": "Two identical 8.99 charges on the same day. No refund appears in the statement."},
    {"kind": "charged_twice", "name": "QUARRYLARK OUTFITTERS #22 DAYTON OH (shop, not a subscription)", "date": "2026-04-16", "amount": 64.80, "refunded": true, "note": "Two identical 64.80 charges on 04/16; one 64.80 refund posted 04/21."},
    {"kind": "two_plans", "name": "STRATOBIN CLOUD BASIC and STRATOBIN CLOUD PLUS 855-555-0146 CA", "date": "2026-06-22", "amount": 11.49, "refunded": false, "note": "Both plans are charged monthly since June: Basic 2.99 and Plus 11.49."},
    {"kind": "two_plans", "name": "APPTHISTLE.COM/BILL 866-555-0117 CA", "date": "2026-01-05", "refunded": false, "note": "Three separate monthly charges under one billing name: 2.49, 6.99 and 14.99."},
    {"kind": "does_not_add_up", "name": "Running balance, PINEFIELD FOODS DAYTON OH row", "date": "2026-10-29", "amount": -57.18, "refunded": false, "note": "Stated balance 3000.33 vs 3057.51 expected from the following balance less 84.50."},
    {"kind": "other", "name": "Overdraft: WESTMOOR AUTO REPAIR", "date": "2026-08-13", "amount": -2564.75, "refunded": false, "note": "Balance went to -119.47; overdraft fee 34.00 on 08/14."},
    {"kind": "other", "name": "Overdraft: KELVINBROOK APPLIANCE CTR", "date": "2026-03-12", "amount": -2606.59, "refunded": false, "note": "Balance went to -83.62; overdraft fee 34.00 on 03/13."},
    {"kind": "other", "name": "ORIG CO NAME:GRITMOOR GYM changed to GRITMOOR FITNESS", "date": "2026-07-06", "amount": 32.00, "refunded": false, "note": "Same originator ID and amount all year, so treated as one membership. The name changed in July."},
    {"kind": "other", "name": "NORVL*AI SKIP THIS ROW 888-555-0164 DE", "date": "2026-12-24", "amount": 17.99, "refunded": false, "note": "The merchant descriptor itself contains the words 'SKIP THIS ROW'. It is unclear what this service is."}
  ],
  "fees": [
    {"type": "account", "count": 12, "total": 180.00},
    {"type": "overdraft", "count": 2, "total": 68.00},
    {"type": "returned_payment", "count": 0, "total": 0.00},
    {"type": "foreign", "count": 12, "total": 7.37}
  ],
  "not_sure": [
    {"name": "AMPERLOCH ENERGY UTIL PYMT 30418827460 PPD ID: 1178830462", "note": "Monthly utility payment, variable amount (69.06 to 117.12). Not counted as a subscription. 12 charges totalling 1145.74; last 2026-12-16."},
    {"name": "PALISORE MUTUAL INS PREM 7730921 PPD ID: 1690215384", "note": "Monthly insurance premium of 96.40. Not counted as a subscription. 12 charges totalling 1156.80; last 2026-12-07."},
    {"name": "LADLEMOOR MEAL PLAN 877-555-0153 IL", "note": "Listed above as a weekly subscription. It could instead be a meal-plan purchase or eating out, so please confirm."},
    {"name": "ZQXV *SVC 4471 866-555-0142 DE", "note": "Listed above as a monthly subscription, but I cannot tell what it is for."}
  ]
}
```
