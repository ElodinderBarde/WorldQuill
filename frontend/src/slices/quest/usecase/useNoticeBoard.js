import { useCallback, useEffect, useMemo, useState } from 'react';
import { getQuests, setQuestPosted } from '../framework/api/questGateway.js';
import {
    adoptNoticeJobs, createNoticeJob, deleteNoticeJob, getNoticeJobs, updateNoticeJob,
} from '../framework/api/noticeJobGateway.js';
import {
    NONSENSE_JOB_COUNT, jobsForKind, pickJobs, placeKindOf, postedQuests, questsOfPlace, withPosted,
} from './noticeBoard.js';

const asList = (value) => (Array.isArray(value) ? value : []);
const FAILED_MESSAGE = 'Aktion fehlgeschlagen.';

/**
 * Notice board of a place: parchments (posted quests and some nonsense jobs, chosen anew on every opening) and the
 * management of the game master (post quests, edit the nonsense jobs).
 */
export function useNoticeBoard(location) {
    const locationId = location?.locationId ?? null;
    const kind = placeKindOf(location);
    const [quests, setQuests] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [message, setMessage] = useState(null);

    const run = useCallback(async (action) => {
        setMessage(null);
        try {
            return await action();
        } catch (err) {
            setMessage(err?.message || FAILED_MESSAGE);
            return null;
        }
    }, []);

    useEffect(() => {
        run(async () => setQuests(asList(await getQuests())));
        run(async () => setJobs(asList(await getNoticeJobs())));
    }, [run]);

    // Chosen once per list of jobs: a change of a quest must not shuffle the board.
    const nonsense = useMemo(() => pickJobs(jobsForKind(jobs, kind), NONSENSE_JOB_COUNT), [jobs, kind]);

    const togglePosted = (quest) => run(async () => {
        await setQuestPosted(quest.questID, !quest.posted);
        setQuests((current) => withPosted(current, quest.questID, !quest.posted));
    });

    /** job: { id?, placeKind, title, text }; without id a new job. */
    const saveJob = (job) => run(async () => {
        const body = { placeKind: job.placeKind || null, title: job.title, text: job.text };
        await (job.id ? updateNoticeJob(job.id, body) : createNoticeJob(body));
        setJobs(asList(await getNoticeJobs()));
        return true;
    });

    const removeJob = (job) => run(async () => {
        await deleteNoticeJob(job.id);
        setJobs((current) => current.filter((entry) => entry.id !== job.id));
    });

    const adoptJobs = () => run(async () => setJobs(asList(await adoptNoticeJobs())));

    return {
        kind,
        parchments: postedQuests(quests, locationId),
        placeQuests: questsOfPlace(quests, locationId),
        nonsense,
        jobs,
        usesDefaultJobs: jobs.length > 0 && jobs.every((job) => job.builtIn),
        togglePosted,
        saveJob,
        removeJob,
        adoptJobs,
        message,
    };
}
