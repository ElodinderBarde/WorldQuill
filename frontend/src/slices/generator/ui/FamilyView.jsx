import { useMemo } from 'react';
import { groupByRelation, toFullName } from '../adapter/relationLabels.js';
import { familyMemberCount } from '../usecase/generatorForm.js';
import { SOURCE_NODE_KEY } from '../usecase/familyTreeLayout.js';
import FamilyTreeDiagram from './FamilyTreeDiagram.jsx';

const ABILITY_KEYS = [['STR', 'strength'], ['DEX', 'dexterity'], ['CON', 'constitution'],
    ['INT', 'intelligence'], ['WIS', 'wisdom'], ['CHA', 'charisma']];

/** Short character sheet of a relative; the values are saved with the relative. */
const statsText = (draft) => ABILITY_KEYS
    .filter(([, key]) => draft?.[key] != null)
    .map(([label, key]) => `${label} ${draft[key]}`)
    .join(' · ');

function RelativeGroups({ relatives, viewedKey, onView }) {
    return (
        <div className="generator-family__groups">
            {groupByRelation(relatives).map((group) => (
                <table key={group.relationType} className="rq-table">
                    <caption>{group.label}</caption>
                    <tbody>
                    {group.members.map((relative) => (
                        <tr key={relative.key} onClick={() => onView(relative.key)} title="Charakterblatt anzeigen"
                            className={`generator-family__row${relative.key === viewedKey ? ' generator-family__row--viewed' : ''}`}>
                            <td>{relative.name}</td>
                            <td>{relative.age != null ? `${relative.age} J.` : ''}</td>
                            <td className="generator-family__stats" title="Zufällige Werte (4W6, die drei höchsten)">
                                {statsText(relative.draft)}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ))}
        </div>
    );
}

/** Generated relatives of the previewed NPC: list by role and drawn family tree. A click shows the character sheet of a relative. */
export default function FamilyView({ generator }) {
    const { generated, family, status, form } = generator;

    const source = useMemo(
        () => (generated ? { name: toFullName(generated.npc), age: generated.npc.age } : null),
        [generated]
    );
    const relatives = useMemo(
        () => family.map(({ key, relationType, npc, draft }) => ({ key, relationType, name: toFullName(npc), age: npc.age, draft })),
        [family]
    );

    if (!generated || !form.hasFamily) {
        return (
            <div className="generator-panel">
                <h3>Familie</h3>
                <p className="generator-panel__empty">„Hat Familie“ aktivieren und einen NPC generieren.</p>
            </div>
        );
    }

    return (
        <div className="generator-panel">
            <h3>Familie von {source.name}</h3>
            {family.length < familyMemberCount(form) && (
                <p className="generator-panel__hint">
                    {familyMemberCount(form) - family.length} Verwandte ausgelassen: keine freien Namen mehr für das Volk
                    (Vorlagen ergänzen) oder keine passende Rolle (z. B. Kinder eines sehr jungen NPC).
                </p>
            )}
            {family.length === 0
                ? <p className="generator-panel__empty">Keine Verwandten erzeugt.</p>
                : (
                    <div className="generator-family">
                        <RelativeGroups relatives={relatives} viewedKey={generator.viewedRelative?.key} onView={generator.viewRelative} />
                        <FamilyTreeDiagram source={source} relatives={relatives}
                            onSelectNode={(key) => (key === SOURCE_NODE_KEY ? generator.viewGeneratedNpc() : generator.viewRelative(key))} />
                    </div>
                )}
            <div className="generator-panel__actions">
                <button type="button" onClick={generator.regenerateFamily} disabled={status.busy || generated.saved}>
                    Familie neu generieren
                </button>
            </div>
        </div>
    );
}
