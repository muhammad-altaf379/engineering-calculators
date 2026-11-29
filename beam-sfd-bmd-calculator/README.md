# Beam SFD / BMD Calculator

**Live tool:** built and tested; the live page on engineeralerts.com is not published yet.
**Code:** [`beam-sfd.js`](beam-sfd.js)

## What it computes

For a simply supported beam: the support reactions, the shear force diagram (SFD), the bending moment diagram (BMD), and the deflection curve — with point loads anywhere on the span and one partial uniformly distributed load (UDL).

## Method, in plain words

- **Reactions** come from static equilibrium: each point load P at distance a from the left support contributes P·(L−a)/L to the left reaction and P·a/L to the right; a UDL is treated as its total load acting at the centre of its length.
- **Shear V(x)** starts at the left reaction, steps down by each point load passed, and decreases linearly across the UDL's length.
- **Bending moment M(x)** is the accumulated area under the shear diagram, sagging-positive.
- **Deflection** is found by integrating M/EI twice exactly — piecewise-polynomial integration between load points — with the boundary conditions v(0) = v(L) = 0, rather than by numerical sampling.

Units: length in metres, loads in kN, UDL in kN/m, E in GPa, I in cm⁴. The pure mathematics is kept separate from the page code (it is exported for Node tests in the source file).

## Inputs

- Beam span L
- Point loads: magnitude and position (multiple loads supported)
- Optional partial UDL: intensity and start/end positions
- E and I, for deflection

## Outputs

- Left and right support reactions
- Shear force and bending moment values/diagrams along the span
- Deflection curve values from the exact integration
