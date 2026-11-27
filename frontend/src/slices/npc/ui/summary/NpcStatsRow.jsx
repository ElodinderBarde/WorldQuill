import { abilityModifier, formatModifier } from '../../usecase/abilityModifier.js';
import './NpcStatsRow.css';

function modifierClass(modifier) {
    if (modifier > 0) return 'mod-pos';
    if (modifier < 0) return 'mod-neg';
    return 'mod-zero';
}

function StatBox({ label, value }) {
    const modifier = abilityModifier(value);

    return (
        <div className="stat-box">
            <div className="stat-label">{label}</div>
            <div className="stat-value">{typeof value === 'number' ? value : '—'}</div>
            <div className={`stat-mod ${modifierClass(modifier)}`}>
                {modifier !== null ? `(${formatModifier(modifier)})` : '—'}
            </div>
        </div>
    );
}

/** Compact one-line stats of an NPC (home page). */
export default function NpcStatsRow({ npc }) {
    if (!npc) return null;
    const stats = npc.stats ?? {};

    return (
        <div className="npc-stats-row">
            <StatBox label="ATK" value={stats.strength} />
            <StatBox label="CHA" value={stats.charisma} />
            <StatBox label="WIS" value={stats.wisdom} />
            <StatBox label="INT" value={stats.intelligence} />
            <StatBox label="KON" value={stats.constitution} />
            <StatBox label="GES" value={stats.dexterity} />

            <div className="stat-box ac">
                <div className="stat-label">AC</div>
                <div className="stat-value">{npc.armor ?? '—'}</div>
            </div>

            <div className="class-box">
                <div>Stufe:<strong>{npc.level ?? '-'}</strong></div>
                <div>Klasse: <strong>{npc.npcClass ?? '—'}</strong></div>
                <div>Subklasse: <strong>{npc.subclass ?? '—'}</strong></div>
            </div>
        </div>
    );
}
