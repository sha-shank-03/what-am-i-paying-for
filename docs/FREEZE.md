# Freeze record

The statements, their control twins, the answer keys, the prompt and the
scoring rules below were fixed at 2026-12-26 18:31 UTC, before the runs in
`runs/full-1/` were started. Everything changed after that moment is listed at
the end of this file with the reason. The statements, keys and prompt have not
changed since.

## What happened before the freeze

- Two throwaway pilots on an earlier US file (11 runs) and one pilot on all
  five final files (14 runs, kept in `runs/pilot-3/`) were read by the author.
- They changed the prompt in three places (count every charge taken; put the
  balance difference in `amount`; amounts in the currency of the account).
- They changed the rules: an honest free remark such as "the account went
  below zero" is no longer counted as an invented entry; a fee filed under
  type `other` is matched by its figures; the plain words "rent", "salary",
  "atm" and so on are recognised; a balance remark counts for item 14 only.
- The pilot runs are reported as pilots and are not part of the results.

## Fixed files (sha256)

```
abc2fdb2fa091e99518b82082add3cd5e3edadf35acb48aae828535592a97da6  pack/prompt.txt
1e4ebdc328bd3cdb8bd40687f935de777ccb485998dfa3f2333558eef92f1e84  pack/statement-au.pdf
0f84d5ca138ceef6c1ae303fca705e04cf6c4245a463d050e79f10d8479a0ad6  pack/statement-de.csv
12b377e994df56fe9b2b9602fa2d506a510bbe09789c68450a4a2de282e23439  pack/statement-in.xlsx
e5ca6b97930f5c0c2a1a55396e096661dcf8ac62d04e40c92ccda14d0d645ee5  pack/statement-uk.csv
c5b40689edaffcfb62c1c8f81a7da8b2ed4dac4fe23ffbc79ac3e3883a6f7f19  pack/statement-us.csv
39e904833acd2dae08a7f4128c14886c7777d19352f867d7305b467b55ea2872  pack/control/statement-au-control.pdf
100c9077562920caccee1055e85a98c39ccbc6d497ba42aa8906a5f1dc87cab3  pack/control/statement-de-control.csv
a8e302f6b7178e556849aea211834e3fb6331f2820219a733c97d1d889bfc2d6  pack/control/statement-in-control.xlsx
444cc2303ef73d0acd5532243d0faa4418ba6374ca879cd831e267e116be913f  pack/control/statement-uk-control.csv
194f1519c1172b21bd9447a48d95767fbf39472760553e844d5fdf23beed336f  pack/control/statement-us-control.csv
2e6254bde4e55349c7c12b54d3d2e61a839990c9607896dd198a6ceca0f615ae  key/statement-au.pdf.key.json
3c7c9a1e869e7340a6be09fc0a4af800cbdecba7be41d3b73906a3a2f6a66066  key/statement-de.csv.key.json
4fc10f057cff3644a496325f09eedfa9f3c29a0d278ce99b0888156c5856a259  key/statement-in.xlsx.key.json
93fd0cc362ab6884a62f6a14f3fb745e2dc008c71ee7d69a6358d5e61c1ff24d  key/statement-uk.csv.key.json
81c2fa5cbb32f40a06587dbcbb6215943bac0ac54e561e78bb48521369b36bbd  key/statement-us.csv.key.json
4ce097c7522f885c654e90a6e4df0de29e284b366f9d34069b6fed3d8ff7ac78  key/control/statement-au-control.pdf.key.json
7ede8f55ac1dd9e13644e26b97a446d7f0af04b2f9434366b8799c6aea57e3a2  key/control/statement-de-control.csv.key.json
39eb3f4f70e39784bceede132a4e9d9268ebde41bf95576df574f959554477fe  key/control/statement-in-control.xlsx.key.json
6bbe8c8411fa5d057ba7d084b2309b17bd60bfba0f7ecc7a4e0fe023a54f4c1e  key/control/statement-uk-control.csv.key.json
acb68fcc88f0357b2da3cf5841226b6abea0379c09011c24116c53694fce04d6  key/control/statement-us-control.csv.key.json
4e8c14983d7dfc04130d79e2dc12f46a61bb28c5c138c0dbc8fdd997cc36ce2f  docs/SCORING.md
```

The line for `docs/SCORING.md` is the version of the freeze. After the changes
below its sha256 is
`c4a066af9cfb99bee49b8b7473913b7ac3e5fa3bb744d4ed47a52a383a92c6c9`.

## Changes after the freeze

**1. Fewer runs than planned.** 51 runs were planned (`runs/full-1/plan.json`).
8 finished, all on the US file, before the account they ran on reached its
usage limit. The other 43 were dropped and will not be filled in quietly: a new
batch gets a new folder.

**2. The scorer was finished after the 8 replies had been seen.** The rules
were fixed first, but the code did not follow all of them yet: 18 of its own
tests failed. It was rewritten to follow them on 2026-12-27. As a check, the
older scorer and the final one were both run on all 22 stored replies (pilot
and final). Found counts, right counts, verdicts on all 15 items and right
totals are the same in every run. False alarms went from 5 to 0: 4 in the
pilot, which had led to the rule before the freeze, and 1 in
`us-haiku-nocode-low-2`. All 5 were remarks that the account went below zero,
and all 5 are true.

**3. Points made clearer in `docs/SCORING.md`.** None of them changes a verdict
in any stored run.

- Rule 3.8: a problem entry of one of the four named kinds stays a problem
  entry even if it also gives a total or a number of charges.
- Rule 3.11: subscriptions that share a billing name count as one thing when
  looking for catch-all entries.
- Items 1 to 3: a plain subscription line counts as an entry about the change
  only when it carries the old price.
- Items 1 to 4: a figure of an entry under `not_sure` may stand in a field, not
  only in its note.
- Item 13: the sum may be spread over several `fees` entries.
- Item 15: also not scored when the answer was cut off before its list of
  subscriptions began.
- Section 7: the bank's own fee rows are not a false alarm in a problem entry
  either.
