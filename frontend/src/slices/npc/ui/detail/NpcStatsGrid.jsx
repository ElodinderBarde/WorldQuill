import { abilityModifier, formatModifier } from '../../usecase/abilityModifier.js';
import './NpcStatsGrid.css';

function StatCell({ label, value, showModifier = true }) {
    const modifier = showModifier ? formatModifier(abilityModifier(value)) : null;

    return (
        <div className="stat-cell">
            <div className="stat-label">{label}</div>
            <div className="stat-value">
                {typeof value === 'number' ? value : '—'}
                {modifier !== null && <span> ({modifier})</span>}
            </div>
        </div>
    );
}

/** Stats grid of the NPC detail page. showClass: false where class, subclass and level are shown elsewhere. */
export default function NpcStatsGrid({ npc, showClass = true }) {
    if (!npc) return <p>Statistiken werden geladen...</p>;
    const stats = npc.stats ?? {};

    return (
        <div className="stats-grid">
            {showClass && <div className="class-box">
                <div><strong>Klasse:</strong> {npc.npcClass ?? '—'}</div>
                <div><strong>Subklasse:</strong> {npc.subclass ?? '—'}</div>
                <div><strong>Stufe:</strong> {npc.level ?? '0'}</div>
            </div>}

            <StatCell label="ATK" value={stats.strength} />
            <StatCell label="CON" value={stats.constitution} />
            <StatCell label="WIS" value={stats.wisdom} />
            <StatCell label="CHA" value={stats.charisma} />
            <StatCell label="INT" value={stats.intelligence} />
            <StatCell label="GES" value={stats.dexterity} />
            {showClass && <StatCell label="AC" value={npc.armor} showModifier={false} />}
        </div>
    );
}
