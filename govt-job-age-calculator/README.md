# Govt Job Age + Relaxation Calculator

**Live tool:** https://engineeralerts.com/online-engineering-calculators/govt-job-age-calculator/
**Code:** [`age-calc.js`](age-calc.js)

## What it computes

Whether a candidate is within the age limit for a Pakistan government job — exactly, in years, months and days — after applying the age relaxation their category allows. It covers the standing rules of PPSC, PMS (Combined Competitive Examination), FPSC, CSS, SPSC, KPPSC and BPSC, and gives a plain eligible / not-eligible verdict with the margin.

## Method, in plain words

1. **Exact age.** Age is counted from the date of birth on the matric certificate up to the date the advertisement specifies — normally its closing date; 1 January of the exam year for PMS (Punjab), 1 September for Sindh CCE, and 31 December of the year before the exam for CSS. The count is in years, months and days, never rounded.
2. **The printed limit is the starting point.** For PPSC and FPSC the general relaxation (+5 years for men, +8 for women in Punjab; +5 federal) is already included in the maximum age printed in the advertisement, so the calculator starts from the printed figure and never adds general relaxation a second time — the mistake most age calculators make.
3. **One category on top.** Where the rules allow, one category relaxation is added: disability (up to +15 years at PPSC), government service, armed-forces service (the service period is excluded from age, up to a cap), backward-area and other categories defined per recruiting body in the code's rules table. Special cases are handled as the rules state them — for example Balochistan's raised cap of 43 years (50 for serving government servants).
4. **Verdict and minimum age.** The calculator works out the date on which the candidate reaches their effective maximum age, compares it with the closing date, and shows the verdict and margin. It also checks the minimum age where the advertisement sets one (21 for CSS and PMS is checked automatically).

## Inputs

- Date of birth
- The date age is counted on (closing date / 1 January / 31 December, as the exam requires)
- Recruiting body (PPSC, PMS, FPSC, CSS, SPSC, KPPSC, BPSC)
- Gender (Punjab's general relaxation differs: +5 men, +8 women)
- Candidate category
- Maximum age printed in the advertisement
- Minimum age in the advertisement (optional)

## Outputs

- Exact age on the counting date (years, months, days)
- Effective maximum age after relaxation, and the date it is reached
- Eligible / not-eligible verdict with the margin in years, months and days
- Step-by-step working that can be checked line by line against the advertisement

The advertisement for a specific post is always the final word — commissions can vary these standing rules for a single post, and the calculator says so.
