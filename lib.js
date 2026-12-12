/* Amer Karim - Hydrogen Energy Levels
 * The energy levels of the hydrogen atom, the photon a jump between two of them
 * gives off, the series those jumps belong to, and the ionisation energy.
 * No DOM; runs in the page and in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports) {
    module.exports = factory();
  } else {
    root.HydrogenSpectrum = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var RYDBERG_EV = 13.605693;        // ionisation energy of hydrogen from the ground state
  var H = 6.62607015e-34;
  var C = 299792458;
  var E = 1.602176634e-19;

  var SERIES = {
    1: { key: 'lyman', label: 'سلسلة ليمان', band: 'فوق بنفسجي' },
    2: { key: 'balmer', label: 'سلسلة بالمر', band: 'مرئي في أغلبها' },
    3: { key: 'paschen', label: 'سلسلة باشن', band: 'تحت أحمر' },
    4: { key: 'brackett', label: 'سلسلة براكيت', band: 'تحت أحمر' },
    5: { key: 'pfund', label: 'سلسلة بفوند', band: 'تحت أحمر' }
  };

  var MAX_LEVEL = 20;

  function level(n) {
    var value = typeof n === 'string' ? Number(n) : n;
    if (typeof value !== 'number' || !isFinite(value)) {
      throw new TypeError('the level must be a number');
    }
    if (value !== Math.floor(value)) {
      throw new Error('The level must be a whole number: the levels are counted 1, 2, 3 and so on');
    }
    if (value < 1) {
      throw new Error('The level must be 1 or higher: level 0 does not exist');
    }
    if (value > MAX_LEVEL) {
      throw new Error('Levels above ' + MAX_LEVEL + ' are too close together to be worth a table');
    }
    var energy = -RYDBERG_EV / (value * value);
    return {
      n: value,
      energyEv: energy,
      energyJ: energy * E,
      bindingEv: -energy,
      radiusPm: 52.9177 * value * value
    };
  }

  function levels(upTo) {
    var top = upTo === undefined ? 6 : upTo;
    var last = level(top);
    var rows = [];
    for (var n = 1; n <= last.n; n++) rows.push(level(n));
    return rows;
  }

  function bandOf(nm) {
    if (nm < 10) return 'أشعة سينية';
    if (nm < 380) return 'فوق بنفسجي';
    if (nm < 750) return 'ضوء مرئي';
    return 'تحت أحمر';
  }

  function transition(from, to) {
    var upper = level(from);
    var lower = level(to);
    if (upper.n <= lower.n) {
      throw new Error('The electron must fall from a higher level to a lower one');
    }
    var deltaEv = upper.energyEv - lower.energyEv;
    var deltaJ = deltaEv * E;
    var wavelengthM = H * C / deltaJ;
    var series = SERIES[lower.n] || { key: 'other', label: 'سلسلة عالية', band: 'تحت أحمر' };
    return {
      from: upper.n,
      to: lower.n,
      deltaEv: deltaEv,
      deltaJ: deltaJ,
      frequencyHz: C / wavelengthM,
      wavelengthM: wavelengthM,
      wavelengthNm: wavelengthM * 1e9,
      band: bandOf(wavelengthM * 1e9),
      series: series.label,
      seriesKey: series.key
    };
  }

  function seriesLines(to, count) {
    var lower = level(to);
    var howMany = count === undefined ? 5 : Math.floor(Number(count));
    if (!isFinite(howMany) || howMany < 1) {
      throw new Error('Ask for at least one line');
    }
    var rows = [];
    for (var i = 1; i <= howMany && lower.n + i <= MAX_LEVEL; i++) {
      rows.push(transition(lower.n + i, lower.n));
    }
    return rows;
  }

  function ionisation() {
    var ground = level(1);
    return {
      energyEv: -ground.energyEv,
      energyJ: -ground.energyJ,
      wavelengthNm: transition(MAX_LEVEL, 1).wavelengthNm
    };
  }

  return {
    constants: { rydbergEv: RYDBERG_EV, maxLevel: MAX_LEVEL },
    seriesNames: SERIES,
    level: level,
    levels: levels,
    transition: transition,
    seriesLines: seriesLines,
    bandOf: bandOf,
    ionisation: ionisation
  };
});
