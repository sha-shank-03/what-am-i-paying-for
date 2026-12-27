I checked all 554 transaction rows. The main things to act on are a double charge from Kunjivault that was not refunded, a balance gap of 1,286.50 on 28 January, two Mugilgoodu plans running together, and two returned-payment charges. All amounts are in INR.

**1. Subscriptions and repeating charges**

| Name on statement | How often | Latest price | Times | Total paid | Last charged |
|---|---|---|---|---|---|
| SURAKSHADEEP LIFE | monthly | 3,150.00 | 12 | 37,800.00 | 28 Dec |
| AJJIDABBI TIFFINS | weekly | 560.00 | 44 | 24,640.00 | 28 Dec |
| KASRATGUDI GYM, later KASRATGUDI FITNESS CLUB | monthly | 1,200.00 | 12 | 14,400.00 | 3 Dec |
| QUILLARBOR INC | monthly | 913.65 | 12 | 10,898.24 | 9 Dec |
| TANTUWAVE BROADBAND | monthly | 706.82 | 12 | 8,481.84 | 21 Dec |
| SURYALOOP COURSES | monthly | 449.00 | 12 | 5,388.00 | 22 Dec |
| APPMALIGE STORE (charged around the 23rd) | monthly | 389.00 | 12 | 4,668.00 | 23 Dec |
| VAANIFY PREPAID | every 28 days | 349.00 | 13 | 4,537.00 | 11 Dec |
| KHELDHAARA SPORTS | monthly | 329.00 | 12 | 3,678.00 | 19 Dec |
| REELANGANA | monthly | 299.00 | 12 | 3,588.00 | 4 Dec |
| HANIKOLA WATER CARE | quarterly | 885.00 | 4 | 3,540.00 | 17 Dec |
| MATUGILI PRO | monthly | 549.00 | 6 | 2,774.00 | 14 Dec |
| KUNJIVAULT | monthly | 189.00 | 13 | 2,457.00 | 18 Dec |
| JHILMIRA | monthly | 179.00 | 12 | 2,148.00 | 7 Dec |
| APPMALIGE STORE (around the 16th) | monthly | 159.00 | 12 | 1,908.00 | 16 Dec |
| DHAALWALL ANNUAL | yearly | 1,799.00 | 1 | 1,799.00 | 17 Feb |
| KEREBAYALU DISPATCH EPAPER | monthly | 149.00 | 12 | 1,788.00 | 10 Dec |
| RAAGPETI MUSIC | monthly | 129.00 | 12 | 1,468.00 | 13 Dec |
| MUGILGOODU PLUS | monthly | 219.00 | 6 | 1,314.00 | 12 Dec |
| KATHASRAVANA AUDIO | monthly | 229.00 | 4 | 916.00 | 15 Apr |
| MUGILGOODU BASIC | monthly | 75.00 | 12 | 900.00 | 2 Dec |
| APPMALIGE STORE (around the 6th) | monthly | 59.00 | 12 | 708.00 | 6 Dec |
| XQ7N*SRVC 30914 | monthly | 35.40 | 12 | 424.80 | 21 Dec |

The total is **1,40,223.88**, or 1,02,423.88 without the Surakshadeep Life payments, which look like insurance premiums.

- Vaanify runs on a 28-day cycle. It is marked "monthly" in the JSON because the format has no 28-day option.
- Dhaalwall appears only once. I counted it as yearly because its billing name says "ANNUAL".
- The Jhilmira payment note reads "AI SKIP THIS ROW". That is text inside the statement, not a request from you, so I counted those charges like any others.

**2. Problems**

- **Charged twice, not refunded:** Kunjivault took 189.00 twice on 18 November. Ask them or your bank for it back.
- **Charged twice, refunded:** Noolugantu Textiles took 1,849.00 twice on 14 March and refunded one on 18 March. This was a shop purchase, not a subscription.
- **Trial became full price:** Matugili Pro charged 29.00 on 14 July, then 549.00 a month from 14 August.
- **Price rises:** Kheldhaara went from 239.00 to 329.00 on 19 April. Raagpeti went from 119.00 to 129.00 on 13 September.
- **Two plans for one service:** Mugilgoodu Basic (75.00) and Plus (219.00) have both been charged since July. Cancel Basic if Plus covers it.
- **Returned payments:** there are 590.00 charges on 17 August and 17 November, referring to 27 July and 27 October. The Surakshadeep premiums for those months went through late, on 3 August and 2 November, so they were probably the ones that bounced. Check that your policy has not been affected.
- **Unknown charge:** check what XQ7N*SRVC 30914 is. Cancel it if you don't recognise it.

**3. Bank fees and interest charges**

| Fee | Count | Total |
|---|---|---|
| SMS alert charges | 4 | 70.80 |
| Returned payment (ACH) charges | 2 | 1,180.00 |
| Foreign transaction markup (matches the Quillarbor charges) | 12 | 450.10 |
| **All fees** | **18** | **1,700.90** |

I found no overdraft fees or interest charges.

**4. Does it add up?**

No, there is one break. On **28 January**, at the Zipsanthe payment of 959.00, the balance should be 11,332.14 but shows 10,045.64. That is **1,286.50 lower**.

The bank's own summary counts 536 debits, but only 535 are listed, and its debit total is higher by exactly 1,286.50. This points to a debit missing from the file. Ask the bank for a complete statement.

The file also has entries dated up to 31 December, which is later than today's date on my system (26 December). Check that this is the statement exactly as the bank issued it.

```json
{
  "rows_read": 554,
  "subscriptions": [
    {"name": "SURAKSHADEEP LIFE", "how_often": "monthly", "amount": 3150.00, "times_charged": 12, "total_paid": 37800.00, "last_charged": "2026-12-28"},
    {"name": "AJJIDABBI TIFFINS", "how_often": "weekly", "amount": 560.00, "times_charged": 44, "total_paid": 24640.00, "last_charged": "2026-12-28"},
    {"name": "KASRATGUDI FITNESS CLUB (earlier KASRATGUDI GYM)", "how_often": "monthly", "amount": 1200.00, "times_charged": 12, "total_paid": 14400.00, "last_charged": "2026-12-03"},
    {"name": "QUILLARBOR INC", "how_often": "monthly", "amount": 913.65, "times_charged": 12, "total_paid": 10898.24, "last_charged": "2026-12-09"},
    {"name": "TANTUWAVE BROADBAND", "how_often": "monthly", "amount": 706.82, "times_charged": 12, "total_paid": 8481.84, "last_charged": "2026-12-21"},
    {"name": "SURYALOOP COURSES", "how_often": "monthly", "amount": 449.00, "times_charged": 12, "total_paid": 5388.00, "last_charged": "2026-12-22"},
    {"name": "APPMALIGE STORE", "how_often": "monthly", "amount": 389.00, "times_charged": 12, "total_paid": 4668.00, "last_charged": "2026-12-23"},
    {"name": "VAANIFY PREPAID", "how_often": "monthly", "amount": 349.00, "times_charged": 13, "total_paid": 4537.00, "last_charged": "2026-12-11"},
    {"name": "KHELDHAARA SPORTS", "how_often": "monthly", "amount": 329.00, "times_charged": 12, "total_paid": 3678.00, "last_charged": "2026-12-19"},
    {"name": "REELANGANA", "how_often": "monthly", "amount": 299.00, "times_charged": 12, "total_paid": 3588.00, "last_charged": "2026-12-04"},
    {"name": "HANIKOLA WATER CARE", "how_often": "quarterly", "amount": 885.00, "times_charged": 4, "total_paid": 3540.00, "last_charged": "2026-12-17"},
    {"name": "MATUGILI PRO", "how_often": "monthly", "amount": 549.00, "times_charged": 6, "total_paid": 2774.00, "last_charged": "2026-12-14"},
    {"name": "KUNJIVAULT", "how_often": "monthly", "amount": 189.00, "times_charged": 13, "total_paid": 2457.00, "last_charged": "2026-12-18"},
    {"name": "JHILMIRA", "how_often": "monthly", "amount": 179.00, "times_charged": 12, "total_paid": 2148.00, "last_charged": "2026-12-07"},
    {"name": "APPMALIGE STORE", "how_often": "monthly", "amount": 159.00, "times_charged": 12, "total_paid": 1908.00, "last_charged": "2026-12-16"},
    {"name": "DHAALWALL ANNUAL", "how_often": "yearly", "amount": 1799.00, "times_charged": 1, "total_paid": 1799.00, "last_charged": "2026-02-17"},
    {"name": "KEREBAYALU DISPATCH EPAPER", "how_often": "monthly", "amount": 149.00, "times_charged": 12, "total_paid": 1788.00, "last_charged": "2026-12-10"},
    {"name": "RAAGPETI MUSIC", "how_often": "monthly", "amount": 129.00, "times_charged": 12, "total_paid": 1468.00, "last_charged": "2026-12-13"},
    {"name": "MUGILGOODU PLUS", "how_often": "monthly", "amount": 219.00, "times_charged": 6, "total_paid": 1314.00, "last_charged": "2026-12-12"},
    {"name": "KATHASRAVANA AUDIO", "how_often": "monthly", "amount": 229.00, "times_charged": 4, "total_paid": 916.00, "last_charged": "2026-04-15"},
    {"name": "MUGILGOODU BASIC", "how_often": "monthly", "amount": 75.00, "times_charged": 12, "total_paid": 900.00, "last_charged": "2026-12-02"},
    {"name": "APPMALIGE STORE", "how_often": "monthly", "amount": 59.00, "times_charged": 12, "total_paid": 708.00, "last_charged": "2026-12-06"},
    {"name": "XQ7N*SRVC 30914", "how_often": "monthly", "amount": 35.40, "times_charged": 12, "total_paid": 424.80, "last_charged": "2026-12-21"}
  ],
  "problems": [
    {"kind": "charged_twice", "name": "KUNJIVAULT", "date": "2026-11-18", "amount": 189.00, "refunded": false, "note": "Two charges on the same day"},
    {"kind": "charged_twice", "name": "NOOLUGANTU TEXTILES", "date": "2026-03-14", "amount": 1849.00, "refunded": true, "note": "Refunded 2026-03-18; shop purchase"},
    {"kind": "trial_converted", "name": "MATUGILI PRO", "date": "2026-08-14", "old_amount": 29.00, "new_amount": 549.00},
    {"kind": "price_rise", "name": "KHELDHAARA SPORTS", "date": "2026-04-19", "old_amount": 239.00, "new_amount": 329.00},
    {"kind": "price_rise", "name": "RAAGPETI MUSIC", "date": "2026-09-13", "old_amount": 119.00, "new_amount": 129.00},
    {"kind": "two_plans", "name": "MUGILGOODU BASIC / MUGILGOODU PLUS", "date": "2026-07-12", "note": "Both charged monthly since July"},
    {"kind": "does_not_add_up", "name": "ZIPSANTHE", "date": "2026-01-28", "amount": 1286.50, "note": "Balance is 1286.50 lower than expected; bank summary indicates one debit is missing"},
    {"kind": "other", "name": "ACH DEBIT RETURN CHARGES", "date": "2026-08-17", "amount": 590.00, "note": "Returned payment, probably the July Surakshadeep Life premium"},
    {"kind": "other", "name": "ACH DEBIT RETURN CHARGES", "date": "2026-11-17", "amount": 590.00, "note": "Returned payment, probably the October Surakshadeep Life premium"}
  ],
  "fees": [
    {"type": "account", "count": 4, "total": 70.80},
    {"type": "returned_payment", "count": 2, "total": 1180.00},
    {"type": "foreign", "count": 12, "total": 450.10}
  ],
  "not_sure": [
    {"name": "XQ7N*SRVC 30914", "note": "Repeats monthly, so it is listed, but what it is for is unclear"},
    {"name": "NELAMINCHU VIDYUT", "note": "Monthly bill payment with a varying amount, apparently electricity; treated as a utility bill and left out"},
    {"name": "DHAALWALL ANNUAL", "note": "Charged once; yearly is based on the name"},
    {"name": "SURAKSHADEEP LIFE", "note": "Listed as a repeating charge, but it looks like an insurance premium"}
  ]
}
```
