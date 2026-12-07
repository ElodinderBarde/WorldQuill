import { useEffect, useRef, useState } from 'react';
import { useChatRoom } from '../usecase/useChatRoom.js';
import { useChatImage } from '../usecase/useChatImage.js';
import { useChatThreads } from '../usecase/useChatThreads.js';
import { formatTime, toggleRecipient } from '../usecase/chatMessages.js';
import { removeChatParticipant, revealChatHistory } from '../framework/api/chatGateway.js';
import './Chat.css';

const NO_SELECTION = [];

function ChatImage({ token, imageKey }) {
    const url = useChatImage(token, imageKey);
    const [zoomed, setZoomed] = useState(false);
    if (!url) return <p className="chat-message__loading">Bild wird geladen …</p>;
    return (
        <>
            <img className="chat-message__image" src={url} alt="Bild vom Spielleiter" onClick={() => setZoomed(true)} />
            {zoomed && (
                <div className="chat-zoom" onClick={() => setZoomed(false)} role="dialog" aria-label="Bild gross">
                    <img src={url} alt="Bild vom Spielleiter" />
                </div>
            )}
        </>
    );
}

function MessageBubble({ token, message, ownId }) {
    if (!message.id) return <p className="chat-info">{message.text}</p>;
    const own = message.senderId === ownId;
    return (
        <div className={`chat-message${own ? ' chat-message--own' : ''}${message.fromGameMaster ? ' chat-message--gm' : ''}`}>
            <div className="chat-message__meta">
                <strong>{own ? 'Du' : message.senderName}</strong>
                <span>{formatTime(message.createdAt)}</span>
            </div>
            {message.imageKey && <ChatImage token={token} imageKey={message.imageKey} />}
            {message.text && <p className="chat-message__text">{message.text}</p>}
        </div>
    );
}

/** Tabs of the chats: room, private chats with unread count, "+ PM". */
function ChatTabs({ threads, onNewPrivateChat }) {
    return (
        <nav className="chat-tabs" aria-label="Chats">
            {threads.chats.map((chat) => {
                const unread = threads.unreadOf(chat);
                return (
                    <button key={chat.key} type="button" className={chat.key === threads.openChat?.key ? 'is-active' : ''}
                        onClick={() => threads.select(chat.key)}>
                        {chat.title}
                        {unread > 0 && <span className="chat-tabs__unread" aria-label={`${unread} neu`}>{unread}</span>}
                    </button>
                );
            })}
            <button type="button" onClick={onNewPrivateChat} title="Private Nachricht an eine oder mehrere Personen">+ PM</button>
        </nav>
    );
}

/** Choice of the members of a new private chat (one person: 1:1, several: group). */
function PrivateChatPicker({ others, onStart, onCancel }) {
    const [memberIds, setMemberIds] = useState(NO_SELECTION);
    return (
        <div className="chat-picker" role="group" aria-label="Neue private Nachricht">
            <p className="chat-hint">Mit wem? Eine Person oder mehrere für einen Gruppen-Chat.</p>
            <div className="chat-recipients">
                {others.map((participant) => (
                    <button key={participant.id} type="button" className={memberIds.includes(participant.id) ? 'is-active' : ''}
                        onClick={() => setMemberIds((current) => toggleRecipient(current, participant.id))}>
                        {participant.name}{participant.gameMaster ? ' (SL)' : ''}
                    </button>
                ))}
                {others.length === 0 && <p className="chat-hint">Noch niemand sonst im Raum.</p>}
            </div>
            <div className="chat-picker__buttons">
                <button type="button" onClick={onCancel}>Abbrechen</button>
                <button type="button" disabled={!memberIds.length} onClick={() => onStart(memberIds)}>Chat öffnen</button>
            </div>
        </div>
    );
}

/**
 * Participants for the DM: "Verlauf freigeben" shows a player the public messages from before its join,
 * "Entfernen" ends its access (with the code it can join again as a new participant).
 */
function MemberList({ room, onChanged, onClose }) {
    const [error, setError] = useState('');
    const players = room.participants.filter((participant) => !participant.gameMaster);
    const act = async (action) => {
        setError('');
        try {
            await action();
            onChanged();
        } catch (err) {
            setError(err?.message ?? 'Aktion fehlgeschlagen.');
        }
    };
    const remove = (player) => {
        if (window.confirm(`${player.name} aus dem Raum entfernen? Mit dem Code kann ${player.name} wieder beitreten.`)) {
            act(() => removeChatParticipant(room.sessionId, player.id));
        }
    };
    return (
        <div className="chat-picker" role="group" aria-label="Teilnehmer">
            <ul className="chat-members">
                {players.map((player) => (
                    <li key={player.id}>
                        <span>{player.name}</span>
                        {!player.historyVisible && (
                            <button type="button" onClick={() => act(() => revealChatHistory(room.sessionId, player.id))}
                                title="Zeigt die öffentlichen Nachrichten von vor dem Beitritt">Verlauf freigeben</button>
                        )}
                        <button type="button" onClick={() => remove(player)}>Entfernen</button>
                    </li>
                ))}
                {players.length === 0 && <li className="chat-hint">Noch keine Spieler im Raum.</li>}
            </ul>
            {error && <p className="chat-error">{error}</p>}
            <div className="chat-picker__buttons">
                <button type="button" onClick={onClose}>Zurück zum Chat</button>
            </div>
        </div>
    );
}

/**
 * Chat room for players (phone) and DM: room chat and private chats (1:1 and group) as tabs; DM also pictures.
 * The open chat decides the recipients: room = to all, private chat = to its members.
 */
export default function ChatRoom({ token, onDenied, header }) {
    const chat = useChatRoom(token, onDenied);
    const threads = useChatThreads(chat);
    const [text, setText] = useState('');
    const [caption, setCaption] = useState('');
    const [picking, setPicking] = useState(false);
    const [managing, setManaging] = useState(false);
    const fileInput = useRef(null);
    const endRef = useRef(null);
    const openMessages = threads.openChat?.messages ?? [];

    useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [openMessages.length, threads.openChat?.key]);

    if (!chat.room) return <div className="chat-screen"><p className="chat-hint">{chat.message || 'Verbinde …'}</p></div>;
    const ownId = chat.room.participantId;
    const others = chat.room.participants.filter((participant) => participant.id !== ownId);

    const submit = async (event) => {
        event.preventDefault();
        if (!text.trim()) return;
        if (await chat.sendText(text.trim(), threads.recipientIds)) setText('');
    };

    const sendPicture = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file && await chat.sendImage(file, caption.trim(), threads.recipientIds)) setCaption('');
    };

    const startPrivateChat = (memberIds) => {
        threads.startPrivateChat(memberIds);
        setPicking(false);
    };

    return (
        <div className="chat-screen">
            <header className="chat-header">
                <div>
                    <h1>{chat.room.sessionName}</h1>
                    <small>{chat.room.participantName} · {chat.connected ? 'verbunden' : 'verbinde …'}</small>
                </div>
                {chat.room.gameMaster && (
                    <button type="button" onClick={() => setManaging((current) => !current)} aria-pressed={managing}>
                        Teilnehmer ({others.length})
                    </button>
                )}
                {header}
            </header>
            <ChatTabs threads={threads} onNewPrivateChat={() => setPicking(true)} />

            {managing ? (
                <MemberList room={chat.room} onChanged={chat.reloadRoom} onClose={() => setManaging(false)} />
            ) : picking ? (
                <PrivateChatPicker others={others} onStart={startPrivateChat} onCancel={() => setPicking(false)} />
            ) : (
                <>
                    <main className="chat-messages" aria-live="polite">
                        {openMessages.length === 0 && <p className="chat-hint">Noch keine Nachrichten.</p>}
                        {openMessages.map((message, index) => (
                            <MessageBubble key={message.id || `info-${index}`} token={token} message={message} ownId={ownId} />
                        ))}
                        <div ref={endRef} />
                    </main>

                    <footer className="chat-compose">
                        {chat.room.gameMaster && (
                            <div className="chat-picture">
                                <input value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="Bildtext (optional)" />
                                <button type="button" onClick={() => fileInput.current?.click()} title="Karte oder NPC-Bild in diesen Chat senden">Bild senden</button>
                                <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={sendPicture} />
                            </div>
                        )}
                        {chat.message && <p className="chat-error">{chat.message}</p>}
                        <form className="chat-input" onSubmit={submit}>
                            <input value={text} onChange={(event) => setText(event.target.value)} maxLength={2000}
                                placeholder={threads.isRoomChat ? 'Nachricht an alle …' : `Private Nachricht an ${threads.openChat.title} …`}
                                enterKeyHint="send" />
                            <button type="submit" disabled={!text.trim()}>Senden</button>
                        </form>
                    </footer>
                </>
            )}
        </div>
    );
}
