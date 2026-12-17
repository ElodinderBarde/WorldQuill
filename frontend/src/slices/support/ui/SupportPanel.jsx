import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getAdminUsers } from '@/slices/admin/framework/api/adminGateway.js';
import { useSupportStatus } from '../usecase/useSupportStatus.js';
import { useSupportConversation } from '../usecase/useSupportConversation.js';
import { useSupportConversations } from '../usecase/useSupportConversations.js';
import { MAX_MESSAGE_LENGTH, SUPPORT_PARAM, canSend, isFromOtherSide, quoteDraft } from '../usecase/supportRules.js';
import './Support.css';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';

const TIME_FORMAT = new Intl.DateTimeFormat('de-CH', { dateStyle: 'short', timeStyle: 'short' });
const NO_USERS = [];
const noUsers = () => Promise.resolve(NO_USERS);

function MessageList({ messages, readerIsOperator }) {
    if (messages.length === 0) return <p className="support__hint">Noch keine Nachrichten.</p>;
    return (
        <ol className="support__messages">
            {messages.map((message) => {
                const incoming = isFromOtherSide(message, readerIsOperator);
                return (
                    <li key={message.id} className={incoming ? 'support__message' : 'support__message support__message--own'}>
                        <div className="support__meta">
                            <strong>{message.fromAdmin ? 'Betreiber' : (message.authorName ?? 'Gelöschter Benutzer')}</strong>
                            {message.fromAdmin && message.authorName && <span>({message.authorName})</span>}
                            <time dateTime={message.createdAt}>{TIME_FORMAT.format(new Date(message.createdAt))}</time>
                            {!incoming && message.read && <span className="support__read">gelesen</span>}
                        </div>
                        <p className="support__text">{message.text}</p>
                    </li>
                );
            })}
        </ol>
    );
}

/** One conversation with the form below; draft: start text (for example a quote of a feedback entry). */
function Conversation({ userId, readerIsOperator, initialDraft = '' }) {
    const conversation = useSupportConversation(userId);
    const [draft, setDraft] = useState(initialDraft);

    const submit = async (event) => {
        event.preventDefault();
        if (await conversation.send(draft)) setDraft('');
    };

    return (
        <div className="support__conversation">
            <MessageList messages={conversation.messages} readerIsOperator={readerIsOperator} />
            <form className="support__form" onSubmit={submit}>
                <textarea value={draft} rows={3} maxLength={MAX_MESSAGE_LENGTH} aria-label="Nachricht"
                          placeholder={readerIsOperator ? 'Nachricht an den Benutzer' : 'Nachricht an den Betreiber'}
                          onChange={(event) => setDraft(event.target.value)} />
                <button type="submit" disabled={!canSend(draft) || conversation.sending}>Senden</button>
            </form>
            {conversation.error && <p className="support__error" role="alert">{conversation.error}</p>}
        </div>
    );
}

/** Operator: list of the conversations, a new conversation with any user, the chosen conversation. */
function OperatorView({ ownUserId }) {
    const [params] = useSearchParams();
    const linkedUserId = params.get(SUPPORT_PARAM.USER);
    const [chosenUserId, setChosenUserId] = useState(linkedUserId ? Number(linkedUserId) : null);
    const { conversations, error } = useSupportConversations(true);
    const loadUsers = useCallback(() => getAdminUsers().catch(noUsers), []);
    const { data: users } = useResource(loadUsers, NO_USERS);
    const otherUsers = (Array.isArray(users) ? users : NO_USERS).filter((user) => user.id !== ownUserId);
    // The quote only belongs to the conversation that the link of the Info page opened.
    const draft = linkedUserId && Number(linkedUserId) === chosenUserId ? quoteDraft(params.get(SUPPORT_PARAM.QUOTE)) : '';
    const chosenName = conversations.find((entry) => entry.userId === chosenUserId)?.username
        ?? otherUsers.find((user) => user.id === chosenUserId)?.username;

    return (
        <>
            <label className="support__new">
                Schreiben an
                <select value={chosenUserId ?? ''} aria-label="Benutzer anschreiben"
                        onChange={(event) => setChosenUserId(event.target.value ? Number(event.target.value) : null)}>
                    <option value="">Benutzer wählen …</option>
                    {otherUsers.map((user) => <option key={user.id} value={user.id}>{user.username}</option>)}
                </select>
            </label>
            {error && <p className="support__error">{error}</p>}
            <ul className="support__conversations">
                {conversations.map((entry) => (
                    <li key={entry.userId}>
                        <button type="button" className={entry.userId === chosenUserId ? 'is-selected' : ''}
                                onClick={() => setChosenUserId(entry.userId)}>
                            <span>{entry.username}</span>
                            {entry.unread > 0 && <span className="support__badge" title="Ungelesen">{entry.unread}</span>}
                        </button>
                    </li>
                ))}
            </ul>
            {chosenUserId != null && (
                <>
                    <h4>Unterhaltung mit {chosenName ?? `Benutzer ${chosenUserId}`}</h4>
                    <Conversation key={chosenUserId} userId={chosenUserId} readerIsOperator initialDraft={draft} />
                </>
            )}
        </>
    );
}

/**
 * Support messages: the operator (ADMIN) writes to the users, for example with a question about a feedback entry,
 * and the users answer. A user sees only the own conversation with the operator.
 */
export default function SupportPanel() {
    const status = useSupportStatus();
    return (
        <section className="support">
            <h2>Support-Nachrichten</h2>
            {status.userId == null && <Skeleton lines={3} />}
            {status.userId != null && status.admin && <OperatorView ownUserId={status.userId} />}
            {status.userId != null && !status.admin && (
                <>
                    <p className="support__hint">Hier schreibt dir der Betreiber, zum Beispiel bei Rückfragen zu deinen Meldungen. Du kannst antworten.</p>
                    <Conversation userId={status.userId} readerIsOperator={false} />
                </>
            )}
        </section>
    );
}
