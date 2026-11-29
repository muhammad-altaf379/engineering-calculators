# HEC CGPA to Percentage Calculator

**Live tool:** https://engineeralerts.com/online-engineering-calculators/hec-cgpa-calculator/
**Code:** [`hec-cgpa.js`](hec-cgpa.js)

## What it computes

A CGPA converted to a percentage the way the Higher Education Commission (HEC) of Pakistan prescribes — using the official band table in HEC's Policy Guidelines for Implementation of Uniform Semester System, Section 13.1. It also builds a CGPA from individual courses when the user does not know theirs yet.

## Method, in plain words

HEC divides the 4.00 scale into letter-grade bands, each with a percentage range — and gives every CGPA in a band the **lowest percentage of that band**. That is why a CGPA of 3.00 converts to **71%**, not the 75% produced by the common ×25 shortcut (which is simply wrong under HEC's table, in both directions: 3.50 is 80%, not 87.5%).

| Grade | CGPA range | HEC percentage |
| --- | --- | --- |
| A | 3.67 – 4.00 | 85% |
| A- | 3.34 – 3.66 | 80% |
| B+ | 3.01 – 3.33 | 75% |
| B | 2.67 – 3.00 | 71% |
| B- | 2.34 – 2.66 | 68% |
| C+ | 2.01 – 2.33 | 64% |
| C | 1.67 – 2.00 | 61% |
| C- | 1.31 – 1.66 | 58% |
| D+ | 1.01 – 1.30 | 54% |
| D | 0.10 – 1.00 | 50% |
| F | 0.00 | Below 50% |

The table is for the semester system; annual-system degrees convert under a separate HEC table. The percentage printed on a student's own transcript is always final.

**Course builder:** CGPA is the credit-hour-weighted average of grade points — total (credit hours × grade point) ÷ total credit hours — computed course by course, then converted with the same band table.

## Inputs

- CGPA (out of 4.00) — or, in the builder, each course's credit hours and grade

## Outputs

- The HEC percentage for the CGPA, with its grade band
- What the ×25 shortcut would (wrongly) give, for comparison
- The CGPA needed to reach the next band up
- In the builder: the computed CGPA, then its converted percentage
