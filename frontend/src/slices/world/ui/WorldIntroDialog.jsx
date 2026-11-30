import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import TourList from '@/core/ui/tutorial/TourList.jsx';
import { useWorldSetup } from '../usecase/useWorldSetup.js';
import {
    MAX_ENTRY_NAME_LENGTH, MAX_WORLD_NAME_LENGTH, SETTLEMENT_TYPES, SETUP_STEP,
} from '../usecase/worldSetup.js';
import './WorldIntroDialog.css';

function TextField({ label, field, form, changeField, maxLength, autoFocus = false }) {
    return (
        <label>
            {label}
            <input
                value={form[field]}
                onChange={(event) => changeField(field, event.target.value)}
                maxLength={maxLength}
                autoFocus={autoFocus}
            />
        </label>
    );
}

function StepContent({ setup, tourStops, onClose }) {
    const { form, changeField } = setup;
    switch (setup.step.id) {
        case SETUP_STEP.WELCOME:
            return (
                <p>
                    Willkommen bei RealmQuill. Eine Welt enthält deine Fraktionen, Ortschaften, Clans, Quests und
                    Partys. Nur der Name ist nötig; alle anderen Schritte kannst du überspringen und später in der
                    Welt-Ansicht nachholen.
                </p>
            );
        case SETUP_STEP.NAME:
            return <TextField label="Name der Welt" field="worldName" form={form} changeField={changeField} maxLength={MAX_WORLD_NAME_LENGTH} autoFocus />;
        case SETUP_STEP.DESCRIPTION:
            return (
                <label>
                    Beschreibung (wird die Notiz der Welt)
                    <textarea
                        value={form.description}
                        onChange={(event) => changeField('description', event.target.value)}
                        rows={6}
                        autoFocus
                    />
                </label>
            );
        case SETUP_STEP.SETTLEMENT:
            return (
                <>
                    <label>
                        Art
                        <select value={form.settlementType} onChange={(event) => changeField('settlementType', event.target.value)}>
                            {SETTLEMENT_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                        </select>
                    </label>
                    <TextField label="Name der Ortschaft" field="settlementName" form={form} changeField={changeField} maxLength={MAX_ENTRY_NAME_LENGTH} autoFocus />
                    <TextField label="Fraktion (optional, wird neu angelegt)" field="factionName" form={form} changeField={changeField} maxLength={MAX_ENTRY_NAME_LENGTH} />
                </>
            );
        case SETUP_STEP.PARTY:
            return (
                <>
                    <TextField label="Name der Party" field="partyName" form={form} changeField={changeField} maxLength={MAX_ENTRY_NAME_LENGTH} autoFocus />
                    <p className="world-intro__hint">"Weiter" legt die Welt an.</p>
                </>
            );
        case SETUP_STEP.TOUR:
            return (
                <>
                    <p>Die Welt "{setup.createdWorld?.campaignName}" ist angelegt und aktiv. Das macht jede Seite:</p>
                    <TourList stops={tourStops} onNavigate={onClose} />
                    <p className="world-intro__hint">Die Tour findest du später wieder unter ⚙ → Tutorial wiederholen.</p>
                </>
            );
        default:
            return null;
    }
}

/**
 * Intro for a new world. Opens by itself when the user has no world, and from the World page.
 *
 * @param {{ tourStops: Array<{ to: string, label: string, text: string }>, onClose: () => void }} props
 */
export default function WorldIntroDialog({ tourStops, onClose }) {
    const setup = useWorldSetup();

    const submit = (event) => {
        event.preventDefault();
        if (setup.isLastStep) onClose();
        else setup.next();
    };

    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.NONE} contentClassName="world-intro">
            <form onSubmit={submit} onKeyDown={(event) => { if (event.key === 'Escape') onClose(); }}>
                <p className="world-intro__progress">Schritt {setup.stepNumber} von {setup.stepCount}</p>
                <h3>{setup.step.title}</h3>
                <div className="world-intro__body">
                    <StepContent setup={setup} tourStops={tourStops} onClose={onClose} />
                </div>
                {setup.error && <p className="world-intro__error" role="alert">{setup.error}</p>}
                <div className="world-intro__buttons">
                    <button type="button" onClick={onClose}>{setup.createdWorld ? 'Schliessen' : 'Abbrechen'}</button>
                    {setup.canGoBack && <button type="button" onClick={setup.back}>Zurück</button>}
                    {setup.step.skippable && !setup.isLastStep && (
                        <button type="button" onClick={setup.skip} disabled={setup.saving}>Überspringen</button>
                    )}
                    <button type="submit" disabled={!setup.canContinue}>
                        {setup.saving ? 'Speichern …' : setup.isLastStep ? 'Fertig' : 'Weiter'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
