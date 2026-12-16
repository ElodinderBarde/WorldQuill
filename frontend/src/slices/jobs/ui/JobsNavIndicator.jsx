import { jobProgressShare, jobProgressText } from '../usecase/jobState.js';
import { useActiveJobs } from '../usecase/useActiveJobs.js';
import './JobsNavIndicator.css';

// Names of the job kinds (JobHandler.kind in the backend); an unknown kind shows the general name.
const KIND_LABELS = { MAP_PUBLICATION: 'Karte veröffentlichen' };
const GENERAL_LABEL = 'Hintergrundauftrag';
const PERCENT = 100;

const labelOf = (job) => KIND_LABELS[job.kind] ?? GENERAL_LABEL;

/** Progress bar in the navbar while own background jobs wait or run (for example a map that is published). */
export default function JobsNavIndicator() {
    const jobs = useActiveJobs();
    if (jobs.length === 0) return null;

    const first = jobs[0];
    const share = jobProgressShare(first);
    const details = jobs.map((job) => `${labelOf(job)}: ${jobProgressText(job, 'Schritte')}`).join('\n');
    return (
        <span className="nav-jobs" role="status" title={details} aria-label={`Wird generiert. ${details}`}>
            <span className="nav-jobs__label">{jobs.length > 1 ? `${jobs.length} Aufträge` : labelOf(first)}</span>
            <span className={share == null ? 'nav-jobs__track is-unknown' : 'nav-jobs__track'}>
                <span className="nav-jobs__bar" style={share == null ? undefined : { width: `${share * PERCENT}%` }} />
            </span>
        </span>
    );
}
