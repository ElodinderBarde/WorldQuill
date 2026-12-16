import { useEffect, useState } from 'react';

import { getRecentJobs } from '../framework/api/jobGateway.js';
import { isActiveJob } from './jobState.js';

// While a job runs, the display follows it closely; otherwise a slow look finds jobs from other tabs.
const ACTIVE_POLL_MILLIS = 2000;
const IDLE_POLL_MILLIS = 30000;

/** Event of this window when a page starts a job (useJobTracker.track): the display looks at once. */
export const JOB_STARTED_EVENT = 'rq:job-started';

export const announceJobStart = () => window.dispatchEvent(new Event(JOB_STARTED_EVENT));

/** Own background jobs that wait or run (all kinds), for the display in the navbar. */
export function useActiveJobs() {
    const [jobs, setJobs] = useState([]);
    const [round, setRound] = useState(0);
    const anyActive = jobs.length > 0;

    useEffect(() => {
        let active = true;
        getRecentJobs()
            .then((recent) => {
                if (active) setJobs(Array.isArray(recent) ? recent.filter(isActiveJob) : []);
            })
            .catch(() => {
                // Without the list the navbar shows nothing; the pages show their own jobs.
            });
        return () => {
            active = false;
        };
    }, [round]);

    useEffect(() => {
        const timer = setTimeout(() => setRound((current) => current + 1), anyActive ? ACTIVE_POLL_MILLIS : IDLE_POLL_MILLIS);
        return () => clearTimeout(timer);
    }, [round, anyActive]);

    useEffect(() => {
        const lookNow = () => setRound((current) => current + 1);
        window.addEventListener(JOB_STARTED_EVENT, lookNow);
        return () => window.removeEventListener(JOB_STARTED_EVENT, lookNow);
    }, []);

    return jobs;
}
