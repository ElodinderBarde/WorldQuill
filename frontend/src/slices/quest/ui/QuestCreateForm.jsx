import { useLocations } from '@/slices/world/usecase/useLocations.js';
import { QUEST_STATUS } from '../adapter/questConverter.js';
import { useQuestCreate } from '../usecase/useQuestCreate.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';
import LocationOptions from '@/slices/world/ui/LocationOptions.jsx';

function TextField({ label, name, quest, onChange, type = 'text', placeholder, list }) {
    return (
        <div className="form-group">
            <label>{label}</label>
            <input type={type} name={name} value={quest[name]} onChange={onChange} placeholder={placeholder} list={list} />
        </div>
    );
}

const REWARD_ITEMS_LIST = 'quest-reward-items';

/** Reward: money in the currency of the world, an item of the catalog (suggestions while typing), free text. */
function RewardFields({ quest, onChange, items, moneyExample }) {
    return (
        <fieldset className="quest-reward">
            <legend>Belohnung</legend>
            <TextField label="Geld:" name="rewardMoney" quest={quest} onChange={onChange} placeholder={moneyExample} />
            <TextField label="Item aus dem Katalog:" name="rewardItemName" quest={quest} onChange={onChange}
                placeholder="Name eintippen und Vorschlag wählen" list={REWARD_ITEMS_LIST} />
            <datalist id={REWARD_ITEMS_LIST}>
                {items.map((item) => <option key={item.id} value={item.name} />)}
            </datalist>
            <TextField label="Weitere Belohnung:" name="rewardText" quest={quest} onChange={onChange}
                placeholder="z. B. Gunst des Grafen, Karte zur Mine" />
        </fieldset>
    );
}

function ConditionField({ label, name, quest, onChange, placeholder }) {
    return (
        <div className="form-group">
            <label>{label}</label>
            <textarea name={name} rows="2" value={quest[name]} onChange={onChange} placeholder={placeholder} />
        </div>
    );
}

/** Creates a quest, or edits editedQuest (QuestDto) when it is set. */
export default function QuestCreateForm({ editedQuest = null, onSaved, onCancel }) {
    const { quest, editing, previousQuests, items, moneyExample, handleChange, save, cancel } = useQuestCreate({ editedQuest, onSaved, onCancel });
    const { cities, villages } = useLocations();

    return (
        <div className="quest-create-container">
            <h3>{editing ? 'Quest bearbeiten:' : 'Neue Quest erstellen:'}</h3>

            <TextField label="Questname:" name="questname" quest={quest} onChange={handleChange} />

            <div className="form-group">
                <label>Vorherige Quest:</label>
                <select name="previousQuestId" value={quest.previousQuestId || ''} onChange={handleChange}>
                    <option value="">Bitte wählen...</option>
                    {sortedByLabel(previousQuests, (previous) => previous.questName).map((previous) => (
                        <option key={previous.questID} value={previous.questID}>{previous.questName}</option>
                    ))}
                </select>
            </div>

            <TextField label="Questgruppe:" name="group" quest={quest} onChange={handleChange} />
            <TextField label="Beschreibung:" name="description" quest={quest} onChange={handleChange} />

            <div className="form-group">
                <label>Ortschaft:</label>
                <select name="questlocationId" value={quest.questlocationId} onChange={handleChange}>
                    <option value="">Bitte wählen...</option>
                    <LocationOptions locations={[...cities, ...villages]} />
                </select>
            </div>

            <ConditionField label="Startbedingung:" name="startCondition" quest={quest} onChange={handleChange}
                placeholder="Wann beginnt die Quest?" />
            <ConditionField label="Endbedingung:" name="endCondition" quest={quest} onChange={handleChange}
                placeholder="Wann ist die Quest erfüllt?" />

            {!editing && (
            <div className="form-group">
                <label>Status:</label>
                <select name="status" value={quest.status} onChange={handleChange}>
                    <option value={QUEST_STATUS.OPEN}>Offen</option>
                    <option value={QUEST_STATUS.COMPLETED}>Abgeschlossen</option>
                </select>
            </div>

            )}

            <RewardFields quest={quest} onChange={handleChange} items={items} moneyExample={moneyExample} />

            {!editing && (
                <>
                    <div className="form-group">
                        <label>Aktiv:</label>
                        <input type="checkbox" name="active" checked={quest.active} onChange={handleChange} />
                    </div>

                    <div className="form-group">
                        <label>Notizen:</label>
                        <textarea name="notes" rows="6" value={quest.notes} onChange={handleChange}
                            placeholder="Hier könnten Ihre Questnotes stehen ..." />
                    </div>
                </>
            )}

            <button type="button" className="save-button" onClick={save}>{editing ? 'Änderungen speichern' : 'Speichern'}</button>
            {editing && <button type="button" className="quest-edit-cancel" onClick={cancel}>Abbrechen</button>}
        </div>
    );
}
