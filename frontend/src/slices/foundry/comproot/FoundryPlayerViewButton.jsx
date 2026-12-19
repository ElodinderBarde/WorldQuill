import { useState } from 'react';
import { FOUNDRY_PICTURE_FOLDER, loadVttExport } from '@/slices/maps/usecase/vtt/vttPackage.js';
import { getParties } from '@/slices/players/framework/api/partyGateway.js';
import { getPlayerCharacters } from '@/slices/players/framework/api/playerCharacterGateway.js';
import { BRIDGE_STATUS } from '../adapter/postMessageFoundryBridge.js';
import { COMMAND } from '../usecase/foundryProtocol.js';
import { FOUNDRY_VIEW, useFoundry } from '../usecase/foundryContext.js';
import { activePartyTokens } from '../usecase/partyTokens.js';

/**
 * Button "Spieleransicht" of the large map (composition: maps export, players, Foundry bridge). Visible only with a
 * connection to the RealmQuill module and a Map Maker map. Sends the map as scene to Foundry, gives every character of
 * the active party a token and shows the scene as the players see it (fog of war of Foundry). A second click ends it.
 */
export default function FoundryPlayerViewButton({ drawnMapId }) {
    const foundry = useFoundry();
    const [busy, setBusy] = useState(false);
    const [sceneId, setSceneId] = useState(null);
    const [message, setMessage] = useState(null);
    if (foundry?.status !== BRIDGE_STATUS.CONNECTED || drawnMapId == null) return null;
    const on = sceneId != null;

    const start = async () => {
        const exported = await loadVttExport(drawnMapId);
        const imported = await foundry.send(COMMAND.IMPORT_SCENE, {
            scene: exported.foundryScene,
            picture: { blob: exported.picture.blob, fileName: `${exported.fileBase}.webp`, folder: FOUNDRY_PICTURE_FOLDER },
        });
        const [parties, characters] = await Promise.all([getParties(), getPlayerCharacters()]);
        const tokens = activePartyTokens(parties, characters);
        const synced = await foundry.send(COMMAND.SYNC_PARTY_TOKENS, { sceneId: imported.sceneId, characters: tokens });
        await foundry.send(COMMAND.PLAYER_VIEW, { sceneId: imported.sceneId, on: true });
        setSceneId(imported.sceneId);
        foundry.setView(FOUNDRY_VIEW.FOUNDRY);
        setMessage(tokens.length === 0
            ? 'Keine aktive Party: keine Tokens gesetzt.'
            : `${tokens.length} Tokens (${synced.created} neu, ${synced.placed} auf der Karte).`);
    };
    const stop = async () => {
        await foundry.send(COMMAND.PLAYER_VIEW, { sceneId, on: false });
        setSceneId(null);
        setMessage(null);
    };
    const toggle = async () => {
        setBusy(true);
        setMessage(null);
        try {
            await (on ? stop() : start());
        } catch (error) {
            setMessage(error.message ?? 'Foundry meldet einen Fehler.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <button type="button" onClick={toggle} disabled={busy} aria-pressed={on}
                    title="Karte als Szene an Foundry senden, Tokens der aktiven Party setzen und mit Fog of War wie die Spieler sehen">
                {busy ? 'Sende an Foundry …' : on ? 'Spieleransicht beenden' : 'Spieleransicht (Foundry)'}
            </button>
            {message && <span className="map-panel__hint" role="status">{message}</span>}
        </>
    );
}
