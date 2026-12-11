import { apiClient } from '@/core/framework/http/apiClient.js';

const JOBS_PATH = '/api/jobs';

/**
 * Background job of the logged in user: { id, kind, subjectId, status (QUEUED, RUNNING, DONE, FAILED),
 * progressDone, progressTotal, queuePosition, result, errorMessage, createdAt, finishedAt }.
 */
export const getJob = (jobId) => apiClient.get(`${JOBS_PATH}/${jobId}`);

/** Own jobs that wait or run, and the ones finished in the last hour; newest first. */
export const getRecentJobs = (kind, subjectId) => {
    const query = new URLSearchParams();
    if (kind) query.set('kind', kind);
    if (subjectId != null) query.set('subjectId', String(subjectId));
    return apiClient.get(`${JOBS_PATH}?${query}`);
};

/** Puts a failed job back into the queue. */
export const retryJob = (jobId) => apiClient.post(`${JOBS_PATH}/${jobId}/retry`);
