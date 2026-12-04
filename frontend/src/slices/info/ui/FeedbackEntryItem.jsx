import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supportLinkFor } from '@/slices/support/usecase/supportRules.js';
import { FEEDBACK_KIND_LABEL, MAX_FEEDBACK_LENGTH, canSendFeedback, pageLabel } from '../usecase/feedbackRules.js';

const formatTime = (instant) => new Date(instant).toLocaleString('de-CH');

function VoteButton({ entry, feedback, disabled }) {
    const title = entry.mayVote ? (entry.votedByMe ? 'Stimme zurücknehmen' : 'Stimme geben') : 'Eigene Einträge lassen sich nicht bewerten';
    return (
        <button type="button" className={`info-feedback__vote${entry.votedByMe ? ' info-feedback__vote--active' : ''}`}
            onClick={() => feedback.toggleVote(entry)} disabled={disabled || !entry.mayVote}
            aria-pressed={entry.votedByMe} title={title} aria-label={`${title} (${entry.votes} Stimmen)`}>
            ▲ {entry.votes}
        </button>
    );
}

function SeenMark({ entry, feedback, disabled }) {
    if (entry.mayModerate) {
        return (
            <label className="info-feedback__seen" title="Als gesehen markieren">
                <input type="checkbox" checked={entry.seen} onChange={() => feedback.toggleSeen(entry)} disabled={disabled} />
                gesehen
            </label>
        );
    }
    return entry.seen ? <span className="info-feedback__seen info-feedback__seen--done">✓ gesehen</span> : null;
}

function CommentForm({ entry, feedback, disabled, onClose }) {
    const [text, setText] = useState('');
    const submit = async (event) => {
        event.preventDefault();
        if (await feedback.comment(entry, text)) onClose();
    };
    return (
        <form className="info-form info-feedback__comment-form" onSubmit={submit}>
            <textarea value={text} onChange={(event) => setText(event.target.value)} rows={2} maxLength={MAX_FEEDBACK_LENGTH}
                placeholder="Antwort an alle Benutzer" aria-label="Kommentar" autoFocus />
            <div className="info-form__buttons">
                <button type="button" onClick={onClose}>Abbrechen</button>
                <button type="submit" disabled={disabled || !canSendFeedback(text)}>Kommentieren</button>
            </div>
        </form>
    );
}

function Comments({ entry, feedback, disabled }) {
    if (entry.comments.length === 0) return null;
    return (
        <ul className="info-feedback__comments">
            {entry.comments.map((comment) => (
                <li key={comment.id} className="info-feedback__comment">
                    <div className="info-feedback__meta">
                        <span className="info-feedback__kind">{comment.authorName}</span>
                        <time dateTime={comment.createdAt}>{formatTime(comment.createdAt)}</time>
                        {entry.mayModerate && (
                            <button type="button" className="info-feedback__remove" onClick={() => feedback.removeComment(comment)}
                                disabled={disabled} title="Kommentar löschen" aria-label="Kommentar löschen">✕</button>
                        )}
                    </div>
                    <p className="info-feedback__text">{comment.text}</p>
                </li>
            ))}
        </ul>
    );
}

/** One suggestion or bug report with votes, "seen" flag and comments of the operator. */
export default function FeedbackEntryItem({ entry, feedback, disabled }) {
    const [commenting, setCommenting] = useState(false);
    const navigate = useNavigate();
    const page = pageLabel(entry.page);
    return (
        <li className={`info-feedback__entry info-feedback__entry--${entry.kind.toLowerCase()}`}>
            <div className="info-feedback__meta">
                <VoteButton entry={entry} feedback={feedback} disabled={disabled} />
                <span className="info-feedback__kind">{FEEDBACK_KIND_LABEL[entry.kind] ?? entry.kind}</span>
                {page && <span className="info-feedback__page">{page}</span>}
                <span>{entry.authorName}</span>
                <time dateTime={entry.createdAt}>{formatTime(entry.createdAt)}</time>
                <SeenMark entry={entry} feedback={feedback} disabled={disabled} />
                {entry.mayModerate && !commenting && (
                    <button type="button" onClick={() => setCommenting(true)} disabled={disabled}>Kommentieren</button>
                )}
                {entry.mayModerate && entry.authorId != null && (
                    <button type="button" onClick={() => navigate(supportLinkFor(entry.authorId, entry.text))}
                            title={`${entry.authorName} eine Support-Nachricht schreiben`}>
                        Anschreiben
                    </button>
                )}
                {entry.mayDelete && (
                    <button type="button" className="info-feedback__remove" onClick={() => feedback.remove(entry)} disabled={disabled}
                        title="Eintrag löschen" aria-label="Eintrag löschen">✕</button>
                )}
            </div>
            <p className="info-feedback__text">{entry.text}</p>
            <Comments entry={entry} feedback={feedback} disabled={disabled} />
            {commenting && (
                <CommentForm entry={entry} feedback={feedback} disabled={disabled} onClose={() => setCommenting(false)} />
            )}
        </li>
    );
}
