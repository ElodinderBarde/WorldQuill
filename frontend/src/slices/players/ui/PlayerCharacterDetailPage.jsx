import { useRef } from 'react';
import { useParams } from 'react-router-dom';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import ImageWithZoom from '@/core/ui/image/ImageWithZoom.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { NPC_PLACEHOLDER_IMAGE } from '@/slices/npc/adapter/npcViewConverter.js';
import NpcStatsGrid from '@/slices/npc/ui/detail/NpcStatsGrid.jsx';
import { formatAttack, formatBonus, formatSpeed, groupActions, toNpcLikeView } from '../adapter/playerCharacterView.js';
import { usePlayerCharacter } from '../usecase/usePlayerCharacter.js';
import HitPointBar from './HitPointBar.jsx';
import PurseEditor from './PurseEditor.jsx';
import InventoryPanel from './InventoryPanel.jsx';
import '@/slices/npc/ui/detail/NpcDetailPage.css';
import './Players.css';

const CENTERED = { display: 'flex', alignItems: 'center', justifyContent: 'center' };
const IMPORT_SOURCE_LABELS = { PDF: 'PDF-Import', DNDBEYOND: 'D&D Beyond' };

function Identity({ character }) {
    return (
        <div>
            <h3>{character.characterName}</h3>
            {character.playerName && <p>Spieler: {character.playerName}</p>}
            <p>{character.race ?? '—'}</p>
            {character.gender && <p>{character.gender}</p>}
            {character.age != null && <p>{character.age} Jahre alt</p>}
            {character.background && <p>Hintergrund: {character.background}</p>}
        </div>
    );
}

function CombatValues({ character }) {
    return (
        <div className="players-panel">
            <h3>Kampfwerte</h3>
            <HitPointBar character={character} />
            <dl className="character-card__values character-card__values--wide">
                <div><dt>RK</dt><dd>{character.armorClass ?? '—'}</dd></div>
                <div><dt>Initiative</dt><dd>{formatBonus(character.initiativeBonus)}</dd></div>
                <div><dt>Übungsbonus</dt><dd>{formatBonus(character.proficiencyBonus)}</dd></div>
                <div><dt>Passive Wahrnehmung</dt><dd>{character.passivePerception ?? '—'}</dd></div>
                <div><dt>Bewegung</dt><dd>{formatSpeed(character.speedFeet)}</dd></div>
            </dl>
        </div>
    );
}

function Actions({ character }) {
    return (
        <div className="players-panel">
            <h3>Angriffe und Aktionen</h3>
            {groupActions(character.actions).map((group) => (
                <div key={group.kind} className="character-card__actions">
                    <span className="character-card__label">{group.label}</span>
                    <ul>{group.actions.map((action) => <li key={action.name}>{formatAttack(action)}</li>)}</ul>
                </div>
            ))}
        </div>
    );
}

function Source({ character }) {
    return (
        <div className="players-panel">
            <h3>Quelle</h3>
            <p>{IMPORT_SOURCE_LABELS[character.importSource] ?? character.importSource}</p>
            {character.sourceUrl && <p><a href={character.sourceUrl} target="_blank" rel="noreferrer">Charakterseite öffnen</a></p>}
            <p className="players-panel__hint">Stand: {new Date(character.importedAt).toLocaleString('de-CH')}</p>
        </div>
    );
}

/** Detail page of a player character, laid out like the NPC detail page. */
export default function PlayerCharacterDetailPage() {
    const { characterId } = useParams();
    const { character, error, savePurse } = usePlayerCharacter(characterId);
    const gridRef = useRef(null);
    useGridStack(gridRef);

    return (
        <div ref={gridRef} className="grid-stack" style={{ minHeight: '800px' }}>
            <GridItem x="0" y="0" w="2" h="3" contentStyle={CENTERED}>
                {character ? <Identity character={character} /> : <p>{error || 'Lade Charakter…'}</p>}
            </GridItem>

            <GridItem x="2" y="0" w="8" h="3">
                {character && <CombatValues character={character} />}
            </GridItem>

            <GridItem x="10" y="0" w="2" h="3" contentStyle={CENTERED}>
                <div style={{ textAlign: 'center' }}>
                    <ImageWithZoom src={character?.avatarUrl || NPC_PLACEHOLDER_IMAGE} alt={`Bild von ${character?.characterName ?? 'Charakter'}`}
                                   imageStyle={{ maxWidth: '100%', maxHeight: '300px', objectFit: 'cover' }} />
                </div>
            </GridItem>

            <GridItem x="0" y="3" w="4" h="6" contentStyle={CENTERED}>
                <NpcStatsGrid npc={toNpcLikeView(character)} />
            </GridItem>

            <GridItem x="4" y="3" w="5" h="6">
                {character && <Actions character={character} />}
            </GridItem>

            <GridItem x="9" y="3" w="3" h="3">
                {character && <Source character={character} />}
            </GridItem>

            <GridItem x="9" y="6" w="3" h="3">
                <div className="players-panel">
                    {character && <PurseEditor key={JSON.stringify(character.purse)} purse={character.purse} onSave={savePurse} />}
                </div>
            </GridItem>

            <GridItem x="0" y="9" w="12" h="4">
                <div className="players-panel">
                    {character && (
                        <InventoryPanel
                            holder={{ playerCharacterId: character.id }}
                            targets={character.partyId ? [{ label: `Gruppeninventar ${character.partyName}`, holder: { partyId: character.partyId } }] : []}
                        />
                    )}
                </div>
            </GridItem>
        </div>
    );
}
