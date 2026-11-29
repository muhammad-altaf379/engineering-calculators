# Engineering Calculators

Free engineering calculators built for [EngineerAlerts](https://engineeralerts.com), used by Pakistani engineering students and job seekers.

Each calculator runs entirely in the browser, shows its working step by step, and is built on the official rules or formulas it claims to follow — a recruiting commission's standing age-relaxation rules, the UET prospectus formula, HEC's own conversion table — not on the shortcuts most calculator sites use.

## The calculators

| Calculator | What it does | Live tool |
| --- | --- | --- |
| [Govt Job Age + Relaxation Calculator](govt-job-age-calculator/) | Exact age on an advertisement's closing date, plus the age relaxation a candidate can claim under PPSC, PMS, FPSC, CSS, SPSC, KPPSC and BPSC rules — with an eligible / not-eligible verdict and margin | [Use it live](https://engineeralerts.com/online-engineering-calculators/govt-job-age-calculator/) |
| [ECAT / UET Aggregate Calculator](ecat-aggregate-calculator/) | UET merit aggregate under the Fall 2026 prospectus formula (FSc: Matric 17% + FSc Part-I 50% + ECAT 33%; DAE: ECAT 33% + Year 1 33.5% + Year 2 33.5%), plus a reverse solver for the ECAT score needed for a target aggregate | [Use it live](https://engineeralerts.com/online-engineering-calculators/ecat-uet-aggregate-calculator/) |
| [HEC CGPA to Percentage Calculator](hec-cgpa-calculator/) | Converts CGPA to percentage using HEC's official band table (3.00 = 71%, not the ×25 shortcut), and can build a CGPA from individual courses first | [Use it live](https://engineeralerts.com/online-engineering-calculators/hec-cgpa-calculator/) |
| [Solar System Size Calculator](solar-system-size-calculator/) | Sizes a home solar system for Pakistan from the actual appliance load — panels, inverter and battery bank — with peak sun hours for 11 Pakistani cities and a reverse mode that checks what a quoted system can run | [Use it live](https://engineeralerts.com/online-engineering-calculators/solar-system-size-calculator/) |
| [Beam SFD / BMD Calculator](beam-sfd-bmd-calculator/) | Reactions, shear force and bending moment diagrams, and deflection for a simply supported beam with point loads and a partial uniform load | Built and tested; the live page is not published yet |

## Tech notes

- Plain vanilla JavaScript — no libraries, no frameworks, no build step, no dependencies.
- Every calculator is a single self-contained `.js` file that runs client-side; nothing is sent to a server.
- On EngineerAlerts the files are served by the site's own "EngineerAlerts Tools" WordPress plugin (v1.3.0), enqueued only on their own pages.
- Each folder's README explains that calculator's formula or method, inputs and outputs in plain words.

## Author

**Muhammad Altaf** — Founder, EngineerAlerts ([engineeralerts.com](https://engineeralerts.com)) · [LinkedIn](https://www.linkedin.com/in/muhammad-altaf379)
