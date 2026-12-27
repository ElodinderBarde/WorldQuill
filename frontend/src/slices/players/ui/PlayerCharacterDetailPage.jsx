import { useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import ImageWithZoom from '@/core/ui/image/ImageWithZoom.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { NPC_PLACEHOLDER_IMAGE } from '@/slices/npc/adapter/npcViewConverter.js';
import NpcStatsGrid from '@/slices/npc/ui/detail/NpcStatsGrid.jsx';
import { formatBonus, formatSpeed, toNpcLikeView } from '../adapter/playerCharacterView.js';
import { usesDndValues } from '../usecase/characterSheetForm.js';
import { usePlayerCharacter } from '../usecase/usePlayerCharacter.js';
import HitPointBar from './HitPointBar.jsx';
import PurseEditor from './PurseEditor.jsx';
import InventoryPanel from './InventoryPanel.jsx';
import AbilitiesPanel from './AbilitiesPanel.jsx';
import CharacterNotesPanel from './CharacterNotesPanel.jsx';
import CharacterSheetDialog from './CharacterSheetDialog.jsx';
import SheetPanel from './SheetPanel.jsx';
import '@/slices/npc/ui/detail/NpcDetailPage.css';
import './Players.css';

const CENTERED = { display: 'flex', alignItems: 'center', justifyContent: 'center' };
const IMPORT_SOURCE_LABELS = { PDF: 'PDF-Import', DNDBEYOND: 'D&D Beyond', MANUAL: 'Von Hand angelegt' };

function Identity({ character }) {
    return (
        <div>
            <h3>{character.characterName}</h3>
            {character.playerName && <p>Spieler: {character.playerName}</p>}
            <p>{character.race ?? '—'}</p>
            {character.gender && <p>{character.gender}</p>}
            {character.age != null && <p>{character.age} Jahre alt</p>}
            {character.background && <p>Hintergrund: {character.background}</p>}
            {character.ruleSystem && <p>Regelwerk: {character.ruleSystem}</p>}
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

function Source({ character, onEdit }) {
    return (
        <div className="players-panel">
            <div className="players-panel__title-row">
                <h3>Quelle</h3>
                <button type="button" onClick={onEdit} title="Name, Regelwerk, Werte und freie Felder ändern">Bogen bearbeiten</button>
            </div>
            <p>{IMPORT_SOURCE_LABELS[character.importSource] ?? character.importSource}</p>
            {character.sourceUrl && <p><a href={character.sourceUrl} target="_blank" rel="noreferrer">Charakterseite öffnen</a></p>}
            <p className="players-panel__hint">Stand: {new Date(character.importedAt).toLocaleString('de-CH')}</p>
        </div>
    );
}

/**
 * Panels of a loaded character. GridStack places the panels once, so the page mounts this grid again
 * (key) when the character changes between D&D values and a free sheet.
 */
function CharacterGrid({ character, dnd, savePurse, abilities, reload, onEditSheet }) {
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const notes = <CharacterNotesPanel key={character.notes ?? ''} character={character} onSaved={reload} />;
    const sheet = <SheetPanel character={character} onEdit={onEditSheet} />;

    return (
        <div ref={gridRef} className="grid-stack" style={{ minHeight: '800px' }}>
            <GridItem x="0" y="0" w="2" h="3" contentStyle={CENTERED}>
                <Identity character={character} />
            </GridItem>

            <GridItem x="2" y="0" w="8" h="3">
                {dnd ? <CombatValues character={character} /> : notes}
            </GridItem>

            <GridItem x="10" y="0" w="2" h="3" contentStyle={CENTERED}>
                <div className="image-fill">
                    <ImageWithZoom src={character.avatarUrl || NPC_PLACEHOLDER_IMAGE} alt={`Bild von ${character.characterName}`}
                                   className="image-fill__img" />
                </div>
            </GridItem>

            <GridItem x="0" y="3" w="4" h="6" contentStyle={dnd ? CENTERED : undefined}>
                {dnd ? <NpcStatsGrid npc={toNpcLikeView(character)} /> : sheet}
            </GridItem>

            <GridItem x="4" y="3" w="5" h="6">
                <AbilitiesPanel character={character} abilities={abilities} />
            </GridItem>

            <GridItem x="9" y="3" w="3" h="3">
                <Source character={character} onEdit={onEditSheet} />
            </GridItem>

            <GridItem x="9" y="6" w="3" h="3">
                <div className="players-panel">
                    <PurseEditor key={JSON.stringify(character.purse)} purse={character.purse} onSave={savePurse} />
                </div>
            </GridItem>

            {dnd && <GridItem x="0" y="9" w="6" h="4">{sheet}</GridItem>}
            {dnd && <GridItem x="6" y="9" w="6" h="4">{notes}</GridItem>}

            <GridItem x="0" y="13" w="12" h="4">
                <div className="players-panel">
                    <InventoryPanel
                        holder={{ playerCharacterId: character.id }}
                        targets={character.partyId ? [{ label: `Gruppeninventar ${character.partyName}`, holder: { partyId: character.partyId } }] : []}
                    />
                </div>
            </GridItem>
        </div>
    );
}

/**
 * Detail page of a player character, laid out like the NPC detail page. D&D values only for D&D 5e (no rule
 * system or a 5e system); the free sheet, abilities and notes for every rule system.
 */
export default function PlayerCharacterDetailPage() {
    const { characterId } = useParams();
    const { character, error, savePurse, abilities, setCharacter, reload } = usePlayerCharacter(characterId);
    const [editingSheet, setEditingSheet] = useState(false);

    if (!character) return <p className="players-panel__hint">{error || 'Lade Charakter…'}</p>;
    const dnd = usesDndValues(character.ruleSystem);

    return (
        <>
            <CharacterGrid key={dnd ? 'dnd' : 'free'} character={character} dnd={dnd} savePurse={savePurse}
                abilities={abilities} reload={reload} onEditSheet={() => setEditingSheet(true)} />
            {editingSheet && (
                <CharacterSheetDialog character={character} onCancel={() => setEditingSheet(false)}
                    onSaved={(saved) => { setCharacter(saved); setEditingSheet(false); }} />
            )}
        </>
    );
}
