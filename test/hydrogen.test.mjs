import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import h from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

test('the ground state is -13.606 eV and the second level is -3.401 eV', () => {
  assert.ok(Math.abs(h.level(1).energyEv + 13.605693) < 1e-6);
  assert.ok(Math.abs(h.level(2).energyEv + 3.401423) < 1e-6);
});

test('the first line of the Lyman series is 10.204 eV and 121.5 nm', () => {
  const line = h.transition(2, 1);
  assert.ok(Math.abs(line.deltaEv - 10.20427) < 1e-4);
  assert.ok(Math.abs(line.wavelengthNm - 121.502) < 0.01);
  assert.equal(line.seriesKey, 'lyman');
  assert.equal(line.band, 'فوق بنفسجي');
});

test('the H alpha line from level 3 to level 2 is 656.1 nm and visible', () => {
  const line = h.transition(3, 2);
  assert.ok(Math.abs(line.wavelengthNm - 656.11) < 0.05);
  assert.equal(line.band, 'ضوء مرئي');
  assert.equal(line.seriesKey, 'balmer');
});

test('the H beta line is 486.0 nm and the jump from 5 to 2 is 433.9 nm', () => {
  // My first figure for the 5 to 2 line was 434.05 nm; the real value from
  // -13.606/25 to -13.606/4 is 2.8572 eV, which is 433.9 nm.
  assert.ok(Math.abs(h.transition(4, 2).wavelengthNm - 486.01) < 0.05);
  assert.ok(Math.abs(h.transition(5, 2).wavelengthNm - 433.9) < 0.2);
});

test('the photon frequency and wavelength multiply to the speed of light', () => {
  const line = h.transition(3, 1);
  assert.ok(Math.abs(line.frequencyHz * line.wavelengthM - 299792458) < 1e-3);
});

test('the ionisation energy is 13.606 eV and its limit is 91.4 nm', () => {
  const ion = h.ionisation();
  assert.ok(Math.abs(ion.energyEv - 13.605693) < 1e-6);
  assert.ok(Math.abs(ion.wavelengthNm - 91.355) < 0.01);
});

test('a series gives its first lines in order', () => {
  const rows = h.seriesLines(2, 3);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].from, 3);
  assert.equal(rows[2].from, 5);
  rows.forEach((row) => assert.equal(row.seriesKey, 'balmer'));
  assert.ok(rows[0].wavelengthNm > rows[1].wavelengthNm);
});

test('the level table runs from one up and the gaps close as n rises', () => {
  const rows = h.levels(6);
  assert.equal(rows.length, 6);
  assert.ok(rows[0].energyEv < rows[5].energyEv);
  const gapLow = rows[1].energyEv - rows[0].energyEv;
  const gapHigh = rows[5].energyEv - rows[4].energyEv;
  assert.ok(gapHigh < gapLow / 5);
  assert.ok(Math.abs(rows[0].radiusPm - 52.9177) < 1e-3);
});

test('the levels and the jumps are refused when they make no sense', () => {
  assert.throws(() => h.level(0), /1 or higher/);
  assert.throws(() => h.level(-2), /1 or higher/);
  assert.throws(() => h.level(2.5), /whole number/);
  assert.throws(() => h.level(25), /too close together/);
  assert.throws(() => h.level('abc'), /must be a number/);
  assert.throws(() => h.transition(2, 2), /higher level to a lower one/);
  assert.throws(() => h.transition(1, 3), /higher level to a lower one/);
  assert.throws(() => h.seriesLines(2, 0), /at least one line/);
});

test('the bands are named from the wavelength', () => {
  assert.equal(h.bandOf(121), 'فوق بنفسجي');
  assert.equal(h.bandOf(656), 'ضوء مرئي');
  assert.equal(h.bandOf(1875), 'تحت أحمر');
});

test('the library defines its global in a bare context with no module object', () => {
  const source = readFileSync(path.join(root, 'lib.js'), 'utf8');
  const sandbox = { globalThis: {} };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  assert.equal(typeof sandbox.globalThis.HydrogenSpectrum.transition, 'function');
  assert.ok(Math.abs(sandbox.globalThis.HydrogenSpectrum.transition(3, 2).wavelengthNm - 656.11) < 0.05);
});

test('the page loads the same library the tests run and holds no second copy of the constants', () => {
  const page = readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d{8}"><\/script>/);
  assert.match(page, /HydrogenSpectrum\.transition/);
  assert.match(page, /HydrogenSpectrum\.levels/);
  assert.doesNotMatch(page, /13\.605693/);
});
