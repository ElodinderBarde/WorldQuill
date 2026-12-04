import { useCallback, useEffect, useRef, useState } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack, VIEWPORT_GRID_OPTIONS } from '@/core/ui/layout/useGridStack.js';
import { closeChatSession, getChatSessions, getGameMasterAccess, openChatSession } from '../framework/api/chatGateway.js';
import ChatRoom from './ChatRoom.jsx';
import SupportPanel from '@/slices/support/ui/SupportPanel.jsx';
import './Chat.css';

const playerLink = (code) => `${window.location.origin}/chat?code=${code}`;

/** Chat rooms of the DM: open a room, show the code for the players, write and send pictures. */
export default function ChatManagerPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef, VIEWPORT_GRID_OPTIONS);
    const [sessions, setSessions] = useState([]);
    const [access, setAccess] = useState(null);
    const [name, setName] = useState('');
    const [message, setMessage] = useState('');

    const load = useCallback(() => getChatSessions().then(setSessions).catch((err) => setMessage(err?.message ?? 'Fehler')), []);
    useEffect(() => { load(); }, [load]);

    const open = async (event) => {
        event.preventDefault();
        try {
            setAccess(await openChatSession(name.trim()));
            setName('');
            load();
        } catch (err) {
            setMessage(err?.message ?? 'Chatraum konnte nicht geöffnet werden.');
        }
    };

    const enter = async (session) => setAccess(await getGameMasterAccess(session.id));

    const close = async (session) => {
        if (!window.confirm(`Chatraum "${session.name}" schliessen? Die Spieler kommen nicht mehr hinein.`)) return;
        await closeChatSession(session.id);
        if (access?.sessionId === session.id) setAccess(null);
        load();
    };

    return (
        <div ref={gridRef} className="grid-stack chat-manager">
            <GridItem x="0" y="0" w="2" h="13" contentClassName="chat-manager__rooms">
                <form onSubmit={open} className="chat-manager__open">
                    <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name, z. B. Sitzung 12" maxLength={100} />
                    <button type="submit" disabled={!name.trim()}>Chatraum öffnen</button>
                </form>
                {message && <p className="chat-error">{message}</p>}
                <ul>
                    {sessions.map((session) => (
                        <li key={session.id} className={access?.sessionId === session.id ? 'is-active' : ''}>
                            <button type="button" className="chat-manager__room" onClick={() => enter(session)} disabled={session.closed}>
                                <strong>{session.name}</strong>
                                <small>{session.closed ? 'geschlossen' : `Code ${session.joinCode} · ${session.participantCount - 1} Spieler`}</small>
                            </button>
                            {!session.closed && <button type="button" onClick={() => close(session)}>Schliessen</button>}
                        </li>
                    ))}
                </ul>
                {access && (
                    <div className="chat-manager__code">
                        <p>Code für die Spieler</p>
                        <strong>{access.joinCode}</strong>
                        <small>Auf dem Handy öffnen: {playerLink(access.joinCode)}</small>
                    </div>
                )}
            </GridItem>
            <GridItem x="2" y="0" w="7" h="13" contentClassName="chat-manager__chat">
                {access
                    ? <ChatRoom key={access.token} token={access.token} onDenied={() => setAccess(null)} />
                    : <p className="chat-hint">Chatraum öffnen oder links wählen.</p>}
            </GridItem>
            <GridItem id="chatSupport" title="Support" x="9" y="0" w="3" h="13">
                <SupportPanel />
            </GridItem>
        </div>
    );
}
