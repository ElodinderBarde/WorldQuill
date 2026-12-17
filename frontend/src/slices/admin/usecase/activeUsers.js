// Active users of the admin tools. Pure functions.

const MS_PER_MINUTE = 60_000;

/** "gerade eben" below one minute, else "vor n Min." (whole minutes, rounded down). */
export function lastRequestText(lastRequest, now) {
    const minutes = Math.floor((now - new Date(lastRequest).getTime()) / MS_PER_MINUTE);
    return minutes < 1 ? 'gerade eben' : `vor ${minutes} Min.`;
}
