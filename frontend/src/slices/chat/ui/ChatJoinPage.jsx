import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useChatProfile } from '../usecase/useChatProfile.js';
import { CHAT_APP_DOWNLOAD_PATH, CHAT_APP_FILE_NAME } from '../usecase/chatApp.js';
import PrivacyLink from '@/slices/legal/ui/PrivacyLink.jsx';
import ChatRoom from './ChatRoom.jsx';
import './Chat.css';

const MAX_CODE_LENGTH = 12;

function AppDownload() {
    return (
        <div className="chat-app-download">
            <a href={CHAT_APP_DOWNLOAD_PATH} download={CHAT_APP_FILE_NAME}>Android-App herunterladen</a>
            <p className="chat-hint">Gleicher Chat als App. Android fragt beim ersten Mal nach der Erlaubnis, Apps aus dem Browser zu installieren.</p>
            <PrivacyLink />
        </div>
    );
}

/** Name of the player, once per device. Every room uses it. */
function ProfileForm({ initialName, maxLength, onSave, onCancel }) {
    const [name, setName] = useState(initialName);
    const submit = (event) => {
        event.preventDefault();
        if (name.trim()) onSave(name);
    };
    return (
        <form onSubmit={submit}>
            <label>
                Dein Name
                <input value={name} onChange={(event) => setName(event.target.value)} maxLength={maxLength} autoComplete="nickname" autoFocus />
            </label>
            <p className="chat-hint">Gilt für alle Räume, denen du ab jetzt beitrittst.</p>
            <div className="chat-picker__buttons">
                {onCancel && <button type="button" onClick={onCancel}>Abbrechen</button>}
                <button type="submit" disabled={!name.trim()}>Speichern</button>
            </div>
        </form>
    );
}

function JoinForm({ initialCode, onJoin }) {
    const [code, setCode] = useState(initialCode);
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        setMessage('');
        setBusy(true);
        try {
            await onJoin(code);
            setCode('');
        } catch (err) {
            setMessage(err?.message ?? 'Beitritt fehlgeschlagen.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <form onSubmit={submit}>
            <label>
                Code eines Raums
                <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} autoCapitalize="characters"
                    autoComplete="off" maxLength={MAX_CODE_LENGTH} placeholder="z. B. K7MPQ2" />
            </label>
            {message && <p className="chat-error">{message}</p>}
            <button type="submit" disabled={!code.trim() || busy}>Beitreten</button>
        </form>
    );
}

/**
 * Chat for the phone of a player (no login): a name per device, then several rooms with their code.
 * The accesses stay on the device, so the rooms open again after a reload.
 */
export default function ChatJoinPage() {
    const [params] = useSearchParams();
    const profile = useChatProfile();
    const [openToken, setOpenToken] = useState(null);
    const [editingName, setEditingName] = useState(false);

    const joinAndOpen = async (code) => setOpenToken((await profile.join(code)).token);
    const leave = (token) => {
        profile.leave(token);
        setOpenToken(null);
    };

    if (openToken) {
        const header = (
            <div className="chat-header__actions">
                <button type="button" onClick={() => setOpenToken(null)}>Räume</button>
                <button type="button" onClick={() => {
                    if (window.confirm('Raum verlassen? Mit dem Code und deinem Namen kommst du später wieder hinein.')) {
                        profile.leaveRoom(openToken).finally(() => setOpenToken(null));
                    }
                }}>Verlassen</button>
            </div>
        );
        return <ChatRoom key={openToken} token={openToken} onDenied={() => leave(openToken)} header={header} />;
    }

    if (!profile.name || editingName) {
        return (
            <div className="chat-screen chat-join">
                <h1>Spiel-Chat</h1>
                <ProfileForm initialName={profile.name} maxLength={profile.maxNameLength}
                    onSave={(name) => { profile.saveName(name); setEditingName(false); }}
                    onCancel={profile.name ? () => setEditingName(false) : null} />
                <AppDownload />
            </div>
        );
    }

    return (
        <div className="chat-screen chat-join">
            <h1>Spiel-Chat</h1>
            <p className="chat-hint">
                Du bist <strong>{profile.name}</strong>.{' '}
                <button type="button" className="chat-link" onClick={() => setEditingName(true)}>Name ändern</button>
            </p>
            {profile.rooms.length > 0 && (
                <ul className="chat-room-list" aria-label="Deine Räume">
                    {profile.rooms.map((room) => (
                        <li key={room.token}>
                            <button type="button" onClick={() => setOpenToken(room.token)}>
                                <strong>{room.sessionName}</strong>
                                {room.joinCode && <small>Code {room.joinCode}</small>}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            <JoinForm initialCode={params.get('code') ?? ''} onJoin={joinAndOpen} />
            <AppDownload />
        </div>
    );
}
