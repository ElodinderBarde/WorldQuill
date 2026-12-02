import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { useChatImageShare } from '../usecase/useChatImageShare.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

/** Sends a picture of any page into an open chat room, to all or to selected players. */
export default function ChatImageShareDialog({ imageSource, onClose }) {
    const share = useChatImageShare(imageSource);
    const { sessions, participants, recipientIds, status } = share;

    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} showCloseButton>
            <form className="chat-share" onSubmit={(event) => { event.preventDefault(); share.send(); }}>
                <h3>Bild an Chat senden</h3>
                <img className="chat-share__preview" src={imageSource} alt="Bild für den Chat" />
                {sessions.length === 0 ? (
                    <p>Kein offener Chatraum. Öffne einen Raum im Chat-Manager.</p>
                ) : (
                    <>
                        <label>
                            Chatraum
                            <select value={share.sessionId ?? ''} onChange={(event) => share.selectSession(event.target.value)}>
                                {sortedByLabel(sessions, (session) => session.name).map((session) => (
                                    <option key={session.id} value={session.id}>{session.name}</option>
                                ))}
                            </select>
                        </label>
                        <fieldset className="chat-share__recipients">
                            <legend>Empfänger (keine Auswahl = an alle)</legend>
                            {participants.length === 0 && <span>Noch keine Spieler im Raum.</span>}
                            {participants.map((participant) => (
                                <label key={participant.id}>
                                    <input type="checkbox" checked={recipientIds.includes(participant.id)}
                                        onChange={() => share.toggle(participant.id)} />
                                    {participant.name}
                                </label>
                            ))}
                        </fieldset>
                        <label>
                            Bildtext
                            <input value={share.caption} onChange={(event) => share.setCaption(event.target.value)} />
                        </label>
                    </>
                )}
                {status.error && <p className="chat-share__error">{status.error}</p>}
                {status.sent && <p className="chat-share__sent">Gesendet.</p>}
                <div className="chat-share__buttons">
                    <button type="button" onClick={onClose}>{status.sent ? 'Schliessen' : 'Abbrechen'}</button>
                    <button type="submit" disabled={!share.canSend}>Senden</button>
                </div>
            </form>
        </Modal>
    );
}
