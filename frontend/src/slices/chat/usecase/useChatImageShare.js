import { useEffect, useState } from 'react';
import {
    getChatSessionParticipants,
    getChatSessions,
    sendChatImageAsGameMaster,
} from '../framework/api/chatGateway.js';
import { toShareFile, toggleRecipient } from './imageShare.js';

const IDLE = { busy: false, error: null, sent: false };

/** State of the dialog "Bild an Chat senden": room, recipients, caption. */
export function useChatImageShare(imageSource) {
    const [sessions, setSessions] = useState([]);
    const [sessionId, setSessionId] = useState(null);
    const [participants, setParticipants] = useState([]);
    const [recipientIds, setRecipientIds] = useState([]);
    const [caption, setCaption] = useState('');
    const [status, setStatus] = useState(IDLE);

    useEffect(() => {
        getChatSessions()
            .then((all) => {
                const open = all.filter((session) => !session.closed);
                setSessions(open);
                setSessionId(open[0]?.id ?? null);
            })
            .catch((err) => setStatus({ ...IDLE, error: err.message }));
    }, []);

    useEffect(() => {
        setParticipants([]);
        setRecipientIds([]);
        if (sessionId == null) return undefined;
        let active = true;
        getChatSessionParticipants(sessionId)
            .then((members) => { if (active) setParticipants(members.filter((member) => !member.gameMaster)); })
            .catch((err) => { if (active) setStatus({ ...IDLE, error: err.message }); });
        return () => { active = false; };
    }, [sessionId]);

    const send = async () => {
        setStatus({ ...IDLE, busy: true });
        try {
            const response = await fetch(imageSource);
            if (!response.ok) throw new Error('Das Bild konnte nicht geladen werden.');
            const file = toShareFile(await response.blob());
            await sendChatImageAsGameMaster(sessionId, file, caption.trim(), recipientIds);
            setStatus({ ...IDLE, sent: true });
        } catch (err) {
            setStatus({ ...IDLE, error: err.message });
        }
    };

    return {
        sessions,
        sessionId,
        selectSession: (id) => setSessionId(Number(id)),
        participants,
        recipientIds,
        toggle: (participantId) => setRecipientIds((ids) => toggleRecipient(ids, participantId)),
        caption,
        setCaption,
        status,
        canSend: sessionId != null && !status.busy && !status.sent,
        send,
    };
}
