# Solar System Size Calculator — Pakistan

**Live tool:** https://engineeralerts.com/online-engineering-calculators/solar-system-size-calculator/
**Code:** [`solar-size.js`](solar-size.js)

## What it computes

The solar system a Pakistani home actually needs, sized from the home's own appliance load instead of a salesman's single number: how many panels, what inverter size, and what battery bank — with every step of the working shown. A reverse mode answers the buyer's other question: given a quoted system, what can it run, and for how long?

## Method, in plain words

- **Daily energy:** every appliance contributes quantity × watts × hours per day; the sum is the daily energy in Wh. Honest detail: a fridge's compressor cycles, so the home presets count 8 running hours for a fridge, not 24.
- **Panel size:** PV watts = daily energy ÷ (peak sun hours × 0.75). The 0.75 derate covers heat, dust, wiring and conversion losses. Peak sun hours are built in for 11 Pakistani cities (about 5.0 for Lahore to 6.0 for Quetta) and can be adjusted. The result is rounded up to whole panels of the chosen wattage.
- **Inverter size:** total connected load × 1.25, rounded up to the next common hybrid size, with a motor-surge reminder (AC compressors, pumps and fridges draw 3–6× their rated watts at startup).
- **Battery bank:** sized from the backup requirement, not the panels — backup load × backup hours ÷ (system voltage × depth of discharge × 0.9). Depth of discharge is 50% for tubular lead-acid and 80% for lithium, and the answer is given as a real series-parallel combination of 12 V units at 12 V, 24 V or 48 V.
- **Reverse mode:** enter a quoted system's panels and batteries and it shows the daily generation, how long the battery carries a chosen load, and a straight yes/no on whether it can run a 1.5-ton inverter AC.

The calculator deliberately gives **sizes, not prices** — panel and inverter prices in Pakistan change too fast for a fixed figure to stay honest. Results are planning estimates; a qualified installer confirms the final design.

## Inputs

- Appliance list (quantity, watts, hours per day) or a quick home preset
- City (for peak sun hours)
- Panel wattage, system voltage, battery type and unit size
- Backup hours and the share of load to run during backup
- Reverse mode: quoted panel and battery figures

## Outputs

- Panel count and total PV watts, with estimated daily/monthly generation
- Inverter size (kW and kVA)
- Battery bank: amp-hours and the series-parallel arrangement of 12 V units
- Charge controller amps where a standalone controller is used
- Step-by-step working for every figure
