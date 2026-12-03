import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getQuests } from '@/slices/quest/framework/api/questGateway.js';
import { NEW_ENCOUNTER, groupText, toEncounterDraft, waveLabel } from '../usecase/encounterDraft.js';
import { useEncounters } from '../usecase/useEncounters.js';
import EncounterEditor from './EncounterEditor.jsx';

const NO_QUESTS = [];
const ALL = 'all';
const WITHOUT = 'none';
const MAX_CATEGORY_NAME_LENGTH = 60;

/** Filter value of a select: all, without, or the id. */
function matches(value, id) {
    if (value === ALL) return true;
    if (value === WITHOUT) return id == null;
    return String(id) === value;
}

function FilterSelect({ label, value, onChange, entries, withoutLabel }) {
    return (
        <label>{label}
            <select value={value} onChange={(event) => onChange(event.target.value)}>
                <option value={ALL}>Alle</option>
                <option value={WITHOUT}>{withoutLabel}</option>
                {entries.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
            </select>
        </label>
    );
}

/** The waves of an encounter; each wave joins the running combat with one click. */
function EncounterView({ encounter, onAddWave, onEdit }) {
    const [added, setAdded] = useState([]);
    return (
        <div className="encounter-view">
            <h3>{encounter.name}</h3>
            <small className="combat-panel__hint">
                {[encounter.categoryName, encounter.questName ? `Quest: ${encounter.questName}` : null].filter(Boolean).join(' · ') || 'Ohne Kategorie und Quest'}
            </small>
            {encounter.waves.map((wave, index) => (
                // Waves have no id; their order is their identity.
                <section key={index} className="encounter-wave">
                    <h4>{encounter.waves.length > 1 ? waveLabel(wave, index) : 'Monster'}</h4>
                    <ul>{wave.groups.map((group, groupIndex) => <li key={groupIndex}>{groupText(group)}</li>)}</ul>
                    <button type="button" onClick={() => { onAddWave(wave); setAdded([...added, index]); }}
                            title="Die Monster würfeln ihre TP; die Initiative würfelt „Fehlende Initiative würfeln“">
                        {added.includes(index) ? 'Nochmals in den Kampf' : 'In den Kampf'}
                    </button>
                    {added.includes(index) && <small className="combat-panel__hint">Im Kampf.</small>}
                </section>
            ))}
            <button type="button" onClick={onEdit}>Bearbeiten</button>
        </div>
    );
}

/**
 * Prepared encounters: filter by category and quest, create, change, and send a wave into the running combat.
 */
export default function EncounterLibrary({ monsters, onAddWave, onClose }) {
    const library = useEncounters();
    const { data: quests } = useResource(getQuests, NO_QUESTS);
    const [categoryFilter, setCategoryFilter] = useState(ALL);
    const [questFilter, setQuestFilter] = useState(ALL);
    const [selectedId, setSelectedId] = useState(null);
    // Encounter in the form (NEW_ENCOUNTER or a draft of an existing one); null: no form.
    const [editing, setEditing] = useState(null);
    const [newCategory, setNewCategory] = useState('');

    const questList = Array.isArray(quests) ? quests : NO_QUESTS;
    const questEntries = questList.map((quest) => ({ id: quest.questID, name: quest.questName }));
    const shown = library.encounters.filter((encounter) => matches(categoryFilter, encounter.categoryId) && matches(questFilter, encounter.questId));
    const selected = library.encounters.find((encounter) => encounter.id === selectedId) ?? null;
    const filteredCategory = library.categories.find((category) => String(category.id) === categoryFilter) ?? null;

    const save = async (draft) => {
        const saved = await library.save(draft);
        if (!saved) return;
        setEditing(null);
        setSelectedId(saved.id);
    };

    const remove = async (encounter) => {
        if (!await library.remove(encounter)) return;
        setEditing(null);
        setSelectedId(null);
    };

    const addCategory = async (event) => {
        event.preventDefault();
        if (newCategory.trim() && await library.addCategory(newCategory.trim())) setNewCategory('');
    };

    const removeCategory = async () => {
        if (await library.removeCategory(filteredCategory)) setCategoryFilter(ALL);
    };

    return (
        <Modal onClose={onClose} contentClassName="encounter-library" lockBodyScroll>
            <aside className="encounter-library__list">
                <div className="encounter-library__head">
                    <h2>Begegnungen</h2>
                    <button type="button" onClick={() => { setSelectedId(null); setEditing(NEW_ENCOUNTER); }}>+ Begegnung</button>
                </div>
                <FilterSelect label="Kategorie" value={categoryFilter} onChange={setCategoryFilter}
                              entries={library.categories} withoutLabel="Ohne Kategorie" />
                {filteredCategory && <button type="button" onClick={removeCategory}>Kategorie „{filteredCategory.name}“ löschen</button>}
                <FilterSelect label="Quest" value={questFilter} onChange={setQuestFilter} entries={questEntries} withoutLabel="Ohne Quest" />
                <ul className="encounter-library__entries">
                    {shown.map((encounter) => (
                        <li key={encounter.id}>
                            <button type="button" className={encounter.id === selectedId ? 'is-selected' : ''}
                                    onClick={() => { setEditing(null); setSelectedId(encounter.id); }}>
                                <strong>{encounter.name}</strong>
                                <small>{[encounter.categoryName, encounter.questName].filter(Boolean).join(' · ')}</small>
                            </button>
                        </li>
                    ))}
                    {shown.length === 0 && <li className="combat-panel__hint">Keine Begegnungen.</li>}
                </ul>
                <form className="encounter-library__category" onSubmit={addCategory}>
                    <input value={newCategory} maxLength={MAX_CATEGORY_NAME_LENGTH} placeholder="Neue Kategorie"
                           aria-label="Neue Kategorie" onChange={(event) => setNewCategory(event.target.value)} />
                    <button type="submit" disabled={!newCategory.trim() || library.status.busy}>+ Kategorie</button>
                </form>
            </aside>
            <section className="encounter-library__detail">
                <button type="button" className="encounter-library__close" onClick={onClose} title="Schliessen">✖</button>
                {library.status.message && <p className="combat-panel__error">{library.status.message}</p>}
                {editing && (
                    <EncounterEditor key={editing.id ?? 'new'} encounter={editing} categories={library.categories} quests={questList}
                                     monsters={monsters} busy={library.status.busy} onSave={save} onRemove={remove}
                                     onCancel={() => setEditing(null)} />
                )}
                {!editing && selected && (
                    <EncounterView key={selected.id} encounter={selected} onAddWave={onAddWave}
                                   onEdit={() => setEditing(toEncounterDraft(selected))} />
                )}
                {!editing && !selected && <p className="combat-panel__hint">Eine Begegnung wählen oder „+ Begegnung“.</p>}
            </section>
        </Modal>
    );
}
