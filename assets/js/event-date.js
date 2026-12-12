/* Shared event-date handling for ReelMela's public feeds.
   Interpret supported human-readable event times in Asia/Kolkata. Past UPCOMING events expire at their date; past LIVE events expire
after their event day plus one grace day. Unknown and ambiguous dates
remain visible. */
(function (root) {
  'use strict';

  var MONTHS = {
    jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2,
    apr: 3, april: 3, may: 4, jun: 5, june: 5, jul: 6, july: 6,
    aug: 7, august: 7, sep: 8, sept: 8, september: 8,
    oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11
  };
  var INDIA_OFFSET_MS = 330 * 60 * 1000;
  var AMBIGUOUS_PAST_DAYS = 90;

  function asDate(value) {
    if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
    if (typeof value === 'number' && isFinite(value)) {
      var numeric = new Date(value);
      return isNaN(numeric.getTime()) ? null : numeric;
    }
    if (value && typeof value.toDate === 'function') {
      try {
        var converted = value.toDate();
        return converted instanceof Date && !isNaN(converted.getTime()) ? converted : null;
      } catch (e) { return null; }
    }
    return null;
  }

  function currentIndiaYear(now) {
    return new Date(now.getTime() + INDIA_OFFSET_MS).getUTCFullYear();
  }

  function makeIndiaDate(year, month, day, hour, minute, second, millisecond) {
    var date = new Date(Date.UTC(year, month, day, hour, minute, second, millisecond) - INDIA_OFFSET_MS);
    var check = new Date(date.getTime() + INDIA_OFFSET_MS);
    if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month ||
        check.getUTCDate() !== day || check.getUTCHours() !== hour ||
        check.getUTCMinutes() !== minute) return null;
    return date;
  }

  function parseEventDate(raw, now) {
    var direct = asDate(raw);
    if (direct) return { date: direct, hasYear: true };
    if (raw == null || raw === '') return null;
    var text = String(raw).trim().replace(/\s+/g, ' ');
    if (!text) return null;

    // ISO date/time. A bare date means the event day remains open through the
    // end of that day in India; a timezone-qualified timestamp is exact.
    var iso = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(?:\s*(Z|[+-]\d{2}:?\d{2}))?)?$/i);
    if (iso) {
      var iy = Number(iso[1]), im = Number(iso[2]) - 1, id = Number(iso[3]);
      if (iso[8]) {
        var exact = new Date(text);
        return isNaN(exact.getTime()) ? null : { date: exact, hasYear: true };
      }
      var hasTime = iso[4] !== undefined;
      var ih = hasTime ? Number(iso[4]) : 23;
      var imin = hasTime ? Number(iso[5]) : 59;
      var isec = hasTime && iso[6] ? Number(iso[6]) : hasTime ? 0 : 59;
      var ims = hasTime && iso[7] ? Number(('0.' + iso[7]) * 1000) : hasTime ? 0 : 999;
      var isoDate = makeIndiaDate(iy, im, id, ih, imin, isec, ims);
      return isoDate ? { date: isoDate, hasYear: true } : null;
    }

    // The known public format includes values such as "Sat, 5 Dec, 11 AM".
    text = text.replace(/^(?:Mon(?:day)?|Tue(?:sday)?|Wed(?:nesday)?|Thu(?:rsday)?|Fri(?:day)?|Sat(?:urday)?|Sun(?:day)?)\.?[,]?\s+/i, '');
    var match = text.match(/^(\d{1,2})(?:st|nd|rd|th)?[ ,]+([A-Za-z]{3,9})(?:[,]?\s+(\d{4}))?(?:[,]?\s+(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?))?$/i);
    var monthFirst = false;
    if (!match) {
      match = text.match(/^([A-Za-z]{3,9})\s+(\d{1,2})(?:st|nd|rd|th)?(?:[,]?\s+(\d{4}))?(?:[,]?\s+(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?))?$/i);
      monthFirst = !!match;
    }
    if (!match) return null;

    var day = Number(monthFirst ? match[2] : match[1]);
    var month = MONTHS[String(monthFirst ? match[1] : match[2]).toLowerCase()];
    if (month === undefined) return null;
    var yearText = monthFirst ? match[3] : match[3];
    var hasYear = !!yearText;
    var timeHour = Number(monthFirst ? match[4] : match[4]);
    var timeMinute = Number(monthFirst ? match[5] : match[5]);
    var meridiem = String(monthFirst ? match[6] : match[6] || '').toLowerCase().replace(/\./g, '');
    var year = hasYear ? Number(yearText) : currentIndiaYear(now);
    var hour = 23, minute = 59, second = 59, millisecond = 999;
    if (meridiem) {
      if (timeHour < 1 || timeHour > 12 || timeMinute > 59) return null;
      hour = timeHour % 12 + (meridiem.charAt(0) === 'p' ? 12 : 0);
      minute = timeMinute || 0;
      second = 0;
      millisecond = 0;
    }
    var parsed = makeIndiaDate(year, month, day, hour, minute, second, millisecond);
    return parsed ? { date: parsed, hasYear: hasYear } : null;
  }

  function isPastUpcoming(event, nowValue) {
    event = event || {};
    if (String(event.status || '').toUpperCase() !== 'UPCOMING') return false;
    var now = asDate(nowValue) || new Date();
    var parsed = parseEventDate(event.date || event.when, now);
    if (!parsed) return false;
    // A yearless date more than 90 days in the past may mean next year's
    // recurring date. Preserve it rather than silently hiding an ambiguous item.
    if (!parsed.hasYear && now.getTime() - parsed.date.getTime() > AMBIGUOUS_PAST_DAYS * 86400000) return false;
    return parsed.date.getTime() < now.getTime();
  }

  /* Auto-clean past dates: UPCOMING expires at its date/time (as above);
     LIVE stays visible through its event day in India plus one grace day
     for uploads, then expires too. Unknown/ambiguous dates stay visible. */
  function isPastEvent(event, nowValue) {
    event = event || {};
    var status = String(event.status || '').toUpperCase();
    if (status === 'UPCOMING') return isPastUpcoming(event, nowValue);
    if (status !== 'LIVE') return false;
    var now = asDate(nowValue) || new Date();
    var parsed = parseEventDate(event.date || event.when, now);
    if (!parsed) return false;
    if (!parsed.hasYear && now.getTime() - parsed.date.getTime() > AMBIGUOUS_PAST_DAYS * 86400000) return false;
    var india = new Date(parsed.date.getTime() + INDIA_OFFSET_MS);
    var dayEnd = makeIndiaDate(india.getUTCFullYear(), india.getUTCMonth(), india.getUTCDate(), 23, 59, 59, 999);
    return !!dayEnd && now.getTime() > dayEnd.getTime() + 86400000;
  }

  var api = { parseEventDate: parseEventDate, isPastUpcoming: isPastUpcoming, isPastEvent: isPastEvent };
  root.RMEventDate = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
