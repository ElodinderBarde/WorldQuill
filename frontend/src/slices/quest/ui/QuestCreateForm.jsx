import { useLocations } from '@/slices/world/usecase/useLocations.js';
import { QUEST_STATUS } from '../adapter/questConverter.js';
import { useQuestCreate } from '../usecase/useQuestCreate.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

function TextField({ label, name, quest, onChange, type = 'text' }) {
    return (
        <div className="form-group">
            <label>{label}</label>
            <input type={type} name={name} value={quest[name]} onChange={onChange} />
        </div>
    );
}

export default function QuestCreateForm() {
    const { quest, previousQuests, handleChange, save } = useQuestCreate();
    const { cities, villages } = useLocations();

    return (
        <div className="quest-create-container">
            <h3>Neue Quest erstellen:</h3>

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
                    {sortedByLabel(cities, (city) => city.cityName).map((city) => <option key={city.locationId} value={city.locationId}>{city.cityName}</option>)}
                    <option disabled>──────────</option>
                    {sortedByLabel(villages, (village) => village.villageName).map((village) => <option key={village.locationId} value={village.locationId}>{village.villageName}</option>)}
                </select>
            </div>

            <div className="form-group">
                <label>Status:</label>
                <select name="status" value={quest.status} onChange={handleChange}>
                    <option value={QUEST_STATUS.OPEN}>Offen</option>
                    <option value={QUEST_STATUS.COMPLETED}>Abgeschlossen</option>
                </select>
            </div>

            <TextField label="Item:" name="priceItem" quest={quest} onChange={handleChange} />
            <TextField label="Gold:" name="priceGold" quest={quest} onChange={handleChange} type="number" />

            <div className="form-group">
                <label>Aktiv:</label>
                <input type="checkbox" name="active" checked={quest.active} onChange={handleChange} />
            </div>

            <div className="form-group">
                <label>Notizen:</label>
                <textarea name="notes" rows="6" value={quest.notes} onChange={handleChange}
                    placeholder="Hier könnten Ihre Questnotes stehen ..." />
            </div>

            <button type="button" className="save-button" onClick={save}>Speichern</button>
        </div>
    );
}
