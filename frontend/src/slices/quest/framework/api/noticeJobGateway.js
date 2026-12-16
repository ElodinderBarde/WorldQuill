import { apiClient } from '@/core/framework/http/apiClient.js';

const JOBS_PATH = '/api/notice-jobs';

/** [{ id, placeKind, title, text, builtIn }]: own jobs, or the jobs of the application (builtIn) while there are none. */
export const getNoticeJobs = () => apiClient.get(JOBS_PATH);

/** job: { placeKind (CITY, VILLAGE, SITE or null), title, text }. The first own job copies the jobs of the application. */
export const createNoticeJob = (job) => apiClient.post(JOBS_PATH, job);

export const updateNoticeJob = (id, job) => apiClient.put(`${JOBS_PATH}/${id}`, job);

export const deleteNoticeJob = (id) => apiClient.delete(`${JOBS_PATH}/${id}`);

/** Copies the jobs of the application into the own list. Answer: the own jobs. */
export const adoptNoticeJobs = () => apiClient.post(`${JOBS_PATH}/adopt`);
