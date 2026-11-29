# ECAT / UET Aggregate Calculator

**Live tool:** https://engineeralerts.com/online-engineering-calculators/ecat-uet-aggregate-calculator/
**Code:** [`ecat-agg.js`](ecat-agg.js)

## What it computes

The merit aggregate for admission to UET (University of Engineering and Technology) under the formula in the UET Undergraduate Prospectus Fall 2026, "Determination of Merit". At UET, "merit" and "aggregate" are the same number. A reverse solver also works out the ECAT score a student needs to reach a target aggregate.

## Formula, in plain words

**FSc (Pre-Engineering) stream:**

> Aggregate = (Matric % × 17%) + (FSc Part-I % × 50%) + (ECAT % × 33%)

Only Part-I marks count — Part-II is not used, even if Intermediate is complete. The older 70% FSc + 30% ECAT formula still shown on many sites was replaced; it overstates the aggregate.

**DAE (Diploma of Associate Engineering) stream:**

> Aggregate = (ECAT % × 33%) + (DAE Year 1 % × 33.5%) + (DAE Year 2 % × 33.5%)

Matric is dropped entirely and Year 3 marks do not count. Each DAE year is taken as its own percentage, so years with different totals are handled separately; the code includes presets for common DAE technologies' year totals (Mechanical, Electrical, Instrumentation, Petroleum, Metallurgy & Welding) plus a custom option.

ECAT itself is 100 MCQs, 4 marks each, out of 400, with no negative marking. Optional Hafiz-e-Quran marks (0–20, as awarded by UET's verification committee) can be included.

**Reverse solver:** given the academic marks and a target aggregate, it solves the same formula backwards for the ECAT score required.

## Inputs

- Stream: FSc or DAE
- FSc mode: Matric obtained/total, FSc Part-I obtained/total, ECAT obtained (out of 400), optional Hafiz-e-Quran marks
- DAE mode: Year 1 obtained/total, Year 2 obtained/total (or a technology preset), ECAT obtained
- Reverse solver: target aggregate %

## Outputs

- The aggregate percentage, with each weighted component shown
- Reverse solver: the ECAT score needed for the target aggregate
