import { useState } from 'react';
import NpcStatsGrid from './NpcStatsGrid.jsx';
import { rollAbilityScores } from '../../usecase/statsRoller.js';
import EditableField from './EditableField.jsx';
import { ABILITIES, FIELD_GROUPS, MAX_ABILITY_SCORE, MIN_ABILITY_SCORE, statsDraftOf, statsError } from '../../adapter/npcEditFields.js';

/** Class, subclass, level and armor (single values) and the six ability scores (one form). */
export default function NpcStatsEditor({ editor, lists }) {
    const { npc, status } = editor;
    const [draft, setDraft] = useState(null);

    if (!npc) return <p>Statistiken werden geladen...</p>;

    const error = draft ? statsError(draft) : null;
    const save = async (event) => {
        event.preventDefault();
        if (!error && await editor.saveStats(draft)) setDraft(null);
    };

    return (
        <section className="npc-card npc-stats">
            <div className="npc-fields">
                {FIELD_GROUPS.combat.map((attribute) => (
                    <EditableField key={attribute} attribute={attribute} editor={editor} lists={lists} />
                ))}
            </div>
            {draft ? (
                <form className="npc-stats__form" onSubmit={save}>
                    {ABILITIES.map(({ key, label }) => (
                        <label key={key}>{label}
                            <input type="number" min={MIN_ABILITY_SCORE} max={MAX_ABILITY_SCORE} value={draft[key]}
                                   onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))} />
                        </label>
                    ))}
                    {error && <p className="npc-edit__error">{error}</p>}
                    <div className="npc-field__actions">
                        <button type="button" title="Neue Werte nach den Regeln der NPC-Erstellung; erst Speichern übernimmt sie"
                                onClick={() => setDraft((current) => ({ ...current, ...rollAbilityScores() }))}>Neu würfeln</button>
                        <button type="submit" disabled={Boolean(error) || status.busy}>Speichern</button>
                        <button type="button" onClick={() => setDraft(null)}>Abbrechen</button>
                    </div>
                </form>
            ) : (
                <>
                    <NpcStatsGrid npc={npc} showClass={false} />
                    <button type="button" onClick={() => setDraft(statsDraftOf(npc))}>Attributwerte ändern</button>
                </>
            )}
        </section>
    );
}
