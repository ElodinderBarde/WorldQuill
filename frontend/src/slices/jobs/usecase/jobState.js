// State of a background job (slice job of the backend) as text for a progress display.

export const JOB_STATUS = Object.freeze({ QUEUED: 'QUEUED', RUNNING: 'RUNNING', DONE: 'DONE', FAILED: 'FAILED' });

export const isActiveJob = (job) => job?.status === JOB_STATUS.QUEUED || job?.status === JOB_STATUS.RUNNING;

/** Short German text: place in the queue, or "12 von 40" with a unit (for example 'Gebäude'). */
export function jobProgressText(job, unit) {
    if (!job) return '';
    if (job.status === JOB_STATUS.QUEUED) {
        return job.queuePosition > 1 ? `Wartet, Platz ${job.queuePosition} in der Warteschlange.` : 'Startet gleich.';
    }
    if (job.status === JOB_STATUS.RUNNING) {
        return job.progressTotal > 0 ? `${job.progressDone} von ${job.progressTotal} ${unit} erledigt.` : 'Läuft.';
    }
    if (job.status === JOB_STATUS.FAILED) return `Fehlgeschlagen: ${job.errorMessage ?? 'unbekannter Fehler'}`;
    return 'Fertig.';
}

/** Share of the work done (0 to 1) for a progress bar; null while the total is not known. */
export function jobProgressShare(job) {
    if (!job || job.progressTotal <= 0) return null;
    return Math.min(1, job.progressDone / job.progressTotal);
}
