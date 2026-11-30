import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { loadText, saveText } from '@/core/framework/storage/localStore.js';
import { joinChat } from '../framework/api/chatGateway.js';
import ChatRoom from './ChatRoom.jsx';
import './Chat.css';

const TOKEN_KEY = 'chat.token';
const NAME_KEY = 'chat.name';

/**
 * Chat for the phone of a player (no login): code of the game session and name, then the chat room.
 * The token stays on the device, so the room opens again after a reload.
 */
export default function ChatJoinPage() {
    const [params] = useSearchParams();
    const [token, setToken] = useState(() => loadText(TOKEN_KEY));
    const [code, setCode] = useState(params.get('code') ?? '');
    const [name, setName] = useState(() => loadText(NAME_KEY) ?? '');
    const [message, setMessage] = useState('');

    const leave = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
    }, []);

    const join = async (event) => {
        event.preventDefault();
        setMessage('');
        try {
            const joined = await joinChat(code.trim(), name.trim());
            saveText(TOKEN_KEY, joined.token);
            saveText(NAME_KEY, name.trim());
            setToken(joined.token);
        } catch (err) {
            setMessage(err?.message ?? 'Beitritt fehlgeschlagen.');
        }
    };

    if (token) {
        return <ChatRoom token={token} onDenied={leave} header={<button type="button" onClick={leave}>Verlassen</button>} />;
    }

    return (
        <div className="chat-screen chat-join">
            <h1>Spiel-Chat</h1>
            <p className="chat-hint">Code vom Spielleiter und deinen Namen eingeben.</p>
            <form onSubmit={join}>
                <label>
                    Code
                    <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} autoCapitalize="characters"
                        autoComplete="off" maxLength={12} placeholder="z. B. K7MPQ2" />
                </label>
                <label>
                    Dein Name
                    <input value={name} onChange={(event) => setName(event.target.value)} maxLength={40} autoComplete="nickname" />
                </label>
                {message && <p className="chat-error">{message}</p>}
                <button type="submit" disabled={!code.trim() || !name.trim()}>Beitreten</button>
            </form>
        </div>
    );
}
