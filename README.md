# Amer Karim — Hydrogen Energy Levels

The energy levels of the hydrogen atom as a working page: the level energies, the photon a jump between two of them gives off, the series those jumps belong to, and the ionisation energy.

**Live page:** https://amerkarim09.github.io/Amer-Karim-Hydrogen-Spectrum/

## What it does

- **The levels.** Levels 1 to 6 with their energy in electron volts, the energy needed to free the electron from that level, and the radius of the orbit in picometres.
- **One transition.** Pick the level the electron falls from and the level it falls to, and the page gives the energy of the photon, its wavelength and frequency, the series it belongs to and the kind of radiation it is.
- **A whole series.** Every jump ending on one level, five lines at a time, with the wavelengths and the band of each, plus the ionisation energy and the limit of the series.

Every number comes from `lib.js`, the same file the test suite runs.

## The physics

    E(n) = −13.606 / n²  eV        λ = hc / ΔE

The levels crowd together as n rises and the energy approaches zero from below, which is why the lines of a series bunch up towards its short wavelength limit instead of spreading evenly. The jumps ending on level 1 are the Lyman series, in the ultraviolet; the ones ending on level 2 are the Balmer series, the only one mostly in the visible, and the reason a hydrogen discharge tube glows pink; ending on level 3 and below gives the infrared Paschen, Brackett and Pfund series.

The ionisation energy of 13.606 eV is the distance from the ground state to zero, and its wavelength, 91.36 nm, is the short wavelength limit of the Lyman series.

## Worked cases

- 2 to 1: 10.204 eV, 121.50 nm, Lyman, ultraviolet.
- 3 to 2: 1.8897 eV, 656.11 nm, Balmer, visible, the H alpha line.
- 4 to 2: 486.01 nm, the H beta line.
- The ground state radius is 52.9 pm, the Bohr radius.

## What it does not do

No fine structure, no electron spin, no relativistic corrections, and no lines of any element other than hydrogen. Levels above 20 are refused as too close together to be worth a table.

## Why the numbers can be trusted

The suite in `test/hydrogen.test.mjs` covers 12 cases: the ground and second level energies, the first Lyman line, H alpha and H beta with the 5 to 2 line, the frequency times the wavelength equalling the speed of light, the ionisation energy and its limit, the lines of a series in order, the level table with its closing gaps and the Bohr radius, every refusal (level zero, a negative level, a fractional level, a level past twenty, a word, a jump upwards, a jump to the same level, asking for no lines), the band names, the library in a bare context, and that the page loads the same library with no second copy of the Rydberg energy.

```bash
npm test
```

## Files

- `lib.js` — the physics, no DOM, works in the page and in Node.
- `index.html` — the page, three sections, Arabic labels, numbers isolated left to right.
- `test/hydrogen.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

MIT licensed.
