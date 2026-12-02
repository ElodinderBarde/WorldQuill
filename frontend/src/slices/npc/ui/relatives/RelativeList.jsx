import { toRelationLabel } from '@/slices/generator/adapter/relationLabels.js';
import './Relatives.css';

/** Entered relatives with a remove button: relatives = [{ npcId, name, relationType }]. */
export default function RelativeList({ relatives, onRemove, busy = false }) {
    if (relatives.length === 0) return <p className="rq-hint">Keine Verwandten eingetragen.</p>;
    return (
        <ul className="relative-list">
            {relatives.map((relative) => (
                <li key={relative.npcId}>
                    <span>{relative.name}</span>
                    <span className="rq-hint">{toRelationLabel(relative.relationType)}</span>
                    <button type="button" onClick={() => onRemove(relative.npcId)} disabled={busy}
                            aria-label={`${relative.name} entfernen`}>
                        Entfernen
                    </button>
                </li>
            ))}
        </ul>
    );
}
