'use strict';
const assert = require('node:assert/strict');
const { isPastUpcoming, parseEventDate } = require('../assets/js/event-date.js');

// 14:56 IST on Saturday 5 December 2026.
const now = new Date('2026-12-05T09:26:00.000Z');

assert.equal(isPastUpcoming({ status: 'UPCOMING', date: 'Sat, 5 Dec, 11 AM' }, now), true,
  'the live stale listing is elapsed in India time');
assert.equal(isPastUpcoming({ status: 'UPCOMING', date: 'Wed, 9 Dec, 11 AM' }, now), false,
  'a future opportunity remains visible');
assert.equal(isPastUpcoming({ status: 'UPCOMING', date: 'Sun, 5 Dec, 2027, 11 AM' }, now), false,
  'an explicit future year remains visible');
assert.equal(isPastUpcoming({ status: 'UPCOMING', date: 'Sat, 5 Dec, 2025, 11 AM' }, now), true,
  'an explicit elapsed year is filtered');
assert.equal(isPastUpcoming({ status: 'LIVE', date: 'Sat, 5 Dec, 11 AM' }, now), false,
  'LIVE events remain visible because their end time is unknown');
assert.equal(isPastUpcoming({ status: 'UPCOMING', date: 'Sat, 4 PM' }, now), false,
  'date strings without a calendar date are preserved');
assert.equal(isPastUpcoming({ status: 'UPCOMING', date: 'Date to be confirmed' }, now), false,
  'unparseable dates are preserved');
assert.equal(isPastUpcoming({ status: 'UPCOMING', date: '5 Dec, 11 AM' }, now), true,
  'a supported month-first/day-first format expires correctly');
assert.equal(isPastUpcoming({ status: 'UPCOMING', date: '2026-12-05' }, now), false,
  'a date-only event remains open until the end of its India-local day');
assert.equal(isPastUpcoming({ status: 'UPCOMING', date: '1 Aug, 11 AM' }, now), false,
  'a yearless date far in the past is preserved as year-ambiguous');
assert.equal(isPastUpcoming({ status: 'UPCOMING', date: '2026-12-05T11:00:00+05:30' }, now), true,
  'an explicit ISO timestamp is compared precisely');
assert.equal(parseEventDate('not a date', now), null,
  'unrecognized formats are not guessed');

console.log('event-date tests passed');
