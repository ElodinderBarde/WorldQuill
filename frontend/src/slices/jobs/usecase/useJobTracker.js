import { useCallback, useEffect, useRef, useState } from 'react';

import { getJob, getRecentJobs, retryJob } from '../framework/api/jobGateway.js';
import { isActiveJob, JOB_STATUS } from './jobState.js';
import { announceJobStart } from './useActiveJobs.js';

const POLL_MILLIS = 2000;

/**
 * Follows the background job of one object (kind + subjectId, for example a map). Finds a job that still runs after
 * a reload, asks for its state every 2 seconds and calls onDone(result) once when it ends well. A failed job stays
 * visible until retry or dismiss.
 */
export function useJobTracker(kind, subjectId, onDone) {
    const [job, setJob] = useState(null);
    const [error, setError] = useState(null);
    const onDoneRef = useRef(onDone);
    onDoneRef.current = onDone;

    // A job of this object from before (other tab, reload, navigation after publishing).
    useEffect(() => {
        setJob(null);
        setError(null);
        if (subjectId == null) return undefined;
        let active = true;
        getRecentJobs(kind, subjectId)
            .then((jobs) => {
                const latest = jobs[0];
                if (active && latest && latest.status !== JOB_STATUS.DONE) setJob(latest);
            })
            .catch(() => {
                // Without the list the page works as before; a new job is tracked through track().
            });
        return () => {
            active = false;
        };
    }, [kind, subjectId]);

    const jobId = job?.id;
    const running = isActiveJob(job);

    useEffect(() => {
        if (!running) return undefined;
        let active = true;
        const timer = setTimeout(async () => {
            try {
                const next = await getJob(jobId);
                if (!active) return;
                setError(null);
                if (next.status === JOB_STATUS.DONE) {
                    setJob(null);
                    onDoneRef.current?.(next.result);
                } else {
                    // A new object makes the next poll; the same state otherwise would stop the effect.
                    setJob({ ...next });
                }
            } catch (err) {
                if (!active) return;
                setError(err.message);
                setJob((current) => (current ? { ...current } : current));
            }
        }, POLL_MILLIS);
        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [jobId, running, job]);

    /** Starts to follow a job that was just created (id from the answer of the backend). */
    const track = useCallback((newJobId) => {
        setError(null);
        setJob({ id: newJobId, status: JOB_STATUS.QUEUED, progressDone: 0, progressTotal: 0, queuePosition: null });
        announceJobStart();
    }, []);

    const retry = useCallback(async () => {
        if (jobId == null) return;
        try {
            setJob(await retryJob(jobId));
            setError(null);
        } catch (err) {
            setError(err.message);
        }
    }, [jobId]);

    const dismiss = useCallback(() => setJob(null), []);

    return { job, error, track, retry, dismiss };
}
