// ---------------------------------------------------------------------------
// IST (Asia/Kolkata, UTC+5:30) date utilities.
//
// IST has a fixed offset of +5:30 with NO daylight savings, so we can safely
// shift any real Date's epoch millis by that fixed amount and then read the
// result back out using the UTC getters. Those UTC getters then represent
// "IST wall clock" fields, no matter what timezone the visitor's browser/OS
// is set to. This avoids ever trusting `Date.getDate()`, `Date.getHours()`,
// etc. (which are local-timezone based) for birthday logic.
// ---------------------------------------------------------------------------

export const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export const SAACHI_BIRTH_YEAR = 2010;
export const SAACHI_BIRTH_MONTH = 7; // August (0-indexed)
export const SAACHI_BIRTH_DATE = 28;

/**
 * Given a real Date (or defaults to "now"), return a Date object whose
 * UTC-getter fields represent the equivalent IST wall-clock time.
 * (This object should NEVER be used with local getters like getDate()/getHours() -
 * always use the getUTC* variants on it.)
 */
export function toISTFields(date = new Date()) {
  return new Date(date.getTime() + IST_OFFSET_MS);
}

/** True if, right now in IST, it is the 28th of August. */
export function isBirthdayTodayIST(date = new Date()) {
  const ist = toISTFields(date);
  return (
    ist.getUTCMonth() === SAACHI_BIRTH_MONTH &&
    ist.getUTCDate() === SAACHI_BIRTH_DATE
  );
}

/** Saachi's age, calculated dynamically from her date of birth, in IST. */
export function calculateAgeIST(date = new Date()) {
  const ist = toISTFields(date);
  const istYear = ist.getUTCFullYear();
  const istMonth = ist.getUTCMonth();
  const istDate = ist.getUTCDate();

  let age = istYear - SAACHI_BIRTH_YEAR;

  const hasHadBirthdayThisYear =
    istMonth > SAACHI_BIRTH_MONTH ||
    (istMonth === SAACHI_BIRTH_MONTH && istDate >= SAACHI_BIRTH_DATE);

  if (!hasHadBirthdayThisYear) {
    age -= 1;
  }

  return age;
}

/**
 * Add a whole number of calendar months to a "fields" Date (as produced by
 * toISTFields), correctly clamping for month-length overflow
 * (e.g. Jan 31 + 1 month lands on the last day of February, not March 3rd).
 */
function addCalendarMonthsUTC(fieldsDate, monthsToAdd) {
  const result = new Date(fieldsDate.getTime());
  const originalDay = result.getUTCDate();

  result.setUTCMonth(result.getUTCMonth() + monthsToAdd);

  // If setUTCMonth overflowed into a later month because the target month is
  // shorter than originalDay (e.g. adding to Jan 31), roll back to the last
  // valid day of the intended month.
  if (result.getUTCDate() !== originalDay) {
    result.setUTCDate(0);
  }

  return result;
}

/**
 * Calendar-accurate countdown breakdown (months, days, hours, minutes,
 * seconds, milliseconds) between "now" (IST) and the next 28 August (IST
 * midnight). Correctly accounts for variable month lengths and leap years by
 * walking calendar months rather than dividing by an approximate
 * milliseconds-per-month constant.
 */
export function getCountdownToNextBirthday(date = new Date()) {
  const nowIST = toISTFields(date);

  const nowYear = nowIST.getUTCFullYear();
  let targetYear = nowYear;

  let target = new Date(
    Date.UTC(targetYear, SAACHI_BIRTH_MONTH, SAACHI_BIRTH_DATE, 0, 0, 0, 0)
  );

  if (target.getTime() <= nowIST.getTime()) {
    targetYear += 1;
    target = new Date(
      Date.UTC(targetYear, SAACHI_BIRTH_MONTH, SAACHI_BIRTH_DATE, 0, 0, 0, 0)
    );
  }

  // Figure out the largest whole number of calendar months we can add to
  // "now" without overshooting the target.
  let months =
    (target.getUTCFullYear() - nowIST.getUTCFullYear()) * 12 +
    (target.getUTCMonth() - nowIST.getUTCMonth());

  let cursor = addCalendarMonthsUTC(nowIST, months);
  if (cursor.getTime() > target.getTime()) {
    months -= 1;
    cursor = addCalendarMonthsUTC(nowIST, months);
  }
  // Also nudge forward if we undershot by a whole extra month (can happen
  // right at day-boundary edge cases).
  while (true) {
    const next = addCalendarMonthsUTC(nowIST, months + 1);
    if (next.getTime() <= target.getTime()) {
      months += 1;
      cursor = next;
    } else {
      break;
    }
  }

  let remainingMs = target.getTime() - cursor.getTime();

  const msPerDay = 24 * 60 * 60 * 1000;
  const msPerHour = 60 * 60 * 1000;
  const msPerMinute = 60 * 1000;

  const days = Math.floor(remainingMs / msPerDay);
  remainingMs -= days * msPerDay;

  const hours = Math.floor(remainingMs / msPerHour);
  remainingMs -= hours * msPerHour;

  const minutes = Math.floor(remainingMs / msPerMinute);
  remainingMs -= minutes * msPerMinute;

  const seconds = Math.floor(remainingMs / 1000);
  remainingMs -= seconds * 1000;

  const milliseconds = Math.max(0, Math.floor(remainingMs));

  return { months, days, hours, minutes, seconds, milliseconds };
}
