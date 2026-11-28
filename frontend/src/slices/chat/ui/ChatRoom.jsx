import { useEffect, useRef, useState } from 'react';
import { useChatRoom } from '../usecase/useChatRoom.js';
import { useChatImage } from '../usecase/useChatImage.js';
import { audienceText, formatTime, toggleRecipient } from '../usecase/chatMessages.js';
import './Chat.css';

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

function MessageBubble({ token, message, room }) {
    if (!message.id) return <p className="chat-info">{message.text}</p>;
    const own = message.senderId === room.participantId;
    return (
        <div className={`chat-message${own ? ' chat-message--own' : ''}${message.fromGameMaster ? ' chat-message--gm' : ''}`}>
            <div className="chat-message__meta">
                <strong>{own ? 'Du' : message.senderName}</strong>
                <span>{audienceText(message, room.participants, room.participantId)} · {formatTime(message.createdAt)}</span>
            </div>
            {message.imageKey && <ChatImage token={token} imageKey={message.imageKey} />}
            {message.text && <p className="chat-message__text">{message.text}</p>}
        </div>
    );
}

/** Chat room for players (phone) and DM: messages, recipients ("an alle" or chosen ones), text; DM also pictures. */
export default function ChatRoom({ token, onDenied, header }) {
    const chat = useChatRoom(token, onDenied);
    const [text, setText] = useState('');
    const [recipientIds, setRecipientIds] = useState([]);
    const [caption, setCaption] = useState('');
    const fileInput = useRef(null);
    const endRef = useRef(null);

    useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [chat.messages.length]);

    if (!chat.room) return <div className="chat-screen"><p className="chat-hint">{chat.message || 'Verbinde …'}</p></div>;
    const others = chat.room.participants.filter((participant) => participant.id !== chat.room.participantId);

    const submit = async (event) => {
        event.preventDefault();
        if (!text.trim()) return;
        if (await chat.sendText(text.trim(), recipientIds)) setText('');
    };

    const sendPicture = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file && await chat.sendImage(file, caption.trim(), recipientIds)) setCaption('');
    };

    return (
        <div className="chat-screen">
            <header className="chat-header">
                <div>
                    <h1>{chat.room.sessionName}</h1>
                    <small>{chat.room.participantName} · {chat.connected ? 'verbunden' : 'verbinde …'}</small>
                </div>
                {header}
            </header>

            <main className="chat-messages" aria-live="polite">
                {chat.messages.length === 0 && <p className="chat-hint">Noch keine Nachrichten.</p>}
                {chat.messages.map((message, index) => (
                    <MessageBubble key={message.id || `info-${index}`} token={token} message={message} room={chat.room} />
                ))}
                <div ref={endRef} />
            </main>

            <footer className="chat-compose">
                <div className="chat-recipients" role="group" aria-label="Empfänger">
                    <button type="button" className={recipientIds.length === 0 ? 'is-active' : ''} onClick={() => setRecipientIds([])}>Alle</button>
                    {others.map((participant) => (
                        <button key={participant.id} type="button" className={recipientIds.includes(participant.id) ? 'is-active' : ''}
                            onClick={() => setRecipientIds((current) => toggleRecipient(current, participant.id))}>
                            {participant.name}{participant.gameMaster ? ' (SL)' : ''}
                        </button>
                    ))}
                </div>
                {chat.room.gameMaster && (
                    <div className="chat-picture">
                        <input value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="Bildtext (optional)" />
                        <button type="button" onClick={() => fileInput.current?.click()} title="Karte oder NPC-Bild senden">Bild senden</button>
                        <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={sendPicture} />
                    </div>
                )}
                {chat.message && <p className="chat-error">{chat.message}</p>}
                <form className="chat-input" onSubmit={submit}>
                    <input value={text} onChange={(event) => setText(event.target.value)} maxLength={2000}
                        placeholder={recipientIds.length ? 'Private Nachricht …' : 'Nachricht an alle …'} enterKeyHint="send" />
                    <button type="submit" disabled={!text.trim()}>Senden</button>
                </form>
            </footer>
        </div>
    );
}
