// Rules of the combat tracker: participants, initiative order, turns and rounds, monster hit points.
// Pure functions, no React. Every function returns a new combat and leaves the given one unchanged.
import { applyHitPointChange } from '@/slices/players/usecase/hitPoints.js';
import { parseDice, rollDice } from './diceNotation.js';

export const COMBATANT_KIND = { PLAYER: 'PLAYER', MONSTER: 'MONSTER' };

/** Round 0: the combat has not started yet. */
export const EMPTY_COMBAT = { round: 0, activeId: null, combatants: [], nextNumber: 1 };

const NOT_STARTED = 0;
const FIRST_ROUND = 1;
const D20_SIDES = 20;

const playerKey = (characterId) => `p-${characterId}`;
const hasInitiative = (combatant) => combatant.initiative != null;
const update = (combat, id, change) => ({
    ...combat,
    combatants: combat.combatants.map((combatant) => (combatant.id === id ? { ...combatant, ...change } : combatant)),
});

/** A d20 roll from 1 to 20. */
export const rollD20 = () => Math.floor(Math.random() * D20_SIDES) + 1;

export const isStarted = (combat) => combat.round > NOT_STARTED;

/** Monsters at 0 hit points are defeated and lose their turn. Players at 0 keep it (death saving throws). */
export function isDefeated(combatant) {
    return combatant.kind === COMBATANT_KIND.MONSTER && combatant.maxHitPoints != null && combatant.currentHitPoints <= 0;
}

/**
 * Order of the turns: highest initiative first. On the same initiative the DM decides with
 * moveCombatant (tieOrder). Combatants without initiative come last, in the order they were added.
 */
export function turnOrder(combat) {
    return [...combat.combatants].sort((left, right) => {
        if (hasInitiative(left) !== hasInitiative(right)) return hasInitiative(left) ? -1 : 1;
        return (right.initiative ?? 0) - (left.initiative ?? 0) || left.tieOrder - right.tieOrder;
    });
}

function withCombatant(combat, combatant) {
    return {
        ...combat,
        combatants: [...combat.combatants, { ...combatant, initiative: null, tieOrder: combat.nextNumber }],
        nextNumber: combat.nextNumber + 1,
    };
}

/**
 * Adds the player characters that are not in the combat yet. Characters in the combat get the current
 * name and initiative bonus; their initiative stays. Hit points stay with the character (backend).
 */
export function withPlayers(combat, characters) {
    return characters.reduce((result, character) => {
        const id = playerKey(character.id);
        const known = { name: character.characterName, initiativeBonus: character.initiativeBonus ?? null };
        if (result.combatants.some((combatant) => combatant.id === id)) return update(result, id, known);
        return withCombatant(result, { id, kind: COMBATANT_KIND.PLAYER, characterId: character.id, ...known });
    }, combat);
}

function highestNumberOf(combat, baseName) {
    return combat.combatants
        .filter((combatant) => combatant.kind === COMBATANT_KIND.MONSTER && combatant.baseName === baseName)
        .reduce((highest, combatant) => Math.max(highest, combatant.number), 0);
}

/**
 * Adds count monsters of one kind. Several monsters of the same kind get numbers ("Goblin 1", "Goblin 2");
 * a single monster keeps its name. Numbers continue when more monsters of the same kind come later.
 * Hit points: maxHitPoints, else every monster rolls hitDice ("2d8+4") on its own.
 * @param {{ name: string, monsterId?: number, count: number, armorClass?: number, maxHitPoints?: number,
 *           hitDice?: string, initiativeBonus?: number }} group
 * @param {() => number} random random source of the dice (tests)
 */
export function withMonsters(combat, {
    name, monsterId = null, count, armorClass = null, maxHitPoints = null, hitDice = null, initiativeBonus = null,
}, random = Math.random) {
    const dice = maxHitPoints == null ? parseDice(hitDice) : null;
    const baseName = name.trim();
    const highest = highestNumberOf(combat, baseName);
    const numbered = count > 1 || highest > 0;
    let result = combat;
    for (let offset = 1; offset <= count; ++offset) {
        // A single monster keeps its plain name but counts as number 1 for later monsters of its kind.
        const number = highest + offset;
        const hitPoints = dice ? rollDice(dice, random) : maxHitPoints;
        result = withCombatant(result, {
            id: `m-${result.nextNumber}`,
            kind: COMBATANT_KIND.MONSTER,
            monsterId,
            baseName,
            number,
            name: numbered ? `${baseName} ${number}` : baseName,
            armorClass,
            initiativeBonus,
            maxHitPoints: hitPoints,
            currentHitPoints: hitPoints,
            hitDice: dice ? hitDice.trim() : null,
            temporaryHitPoints: 0,
        });
    }
    return result;
}

/** Initiative as rolled at the table (total of d20 and bonus); null clears it. */
export const withInitiative = (combat, id, initiative) => update(combat, id, { initiative });

/** Rolls d20 plus bonus for all monsters without initiative. Players roll themselves. */
export function withRolledMonsterInitiative(combat, roll = rollD20) {
    return combat.combatants
        .filter((combatant) => combatant.kind === COMBATANT_KIND.MONSTER && !hasInitiative(combatant))
        .reduce((result, monster) => withInitiative(result, monster.id, roll() + (monster.initiativeBonus ?? 0)), combat);
}

/**
 * Moves a combatant one place up (direction -1) or down (+1), but only past a neighbour with the
 * same initiative. A higher roll always acts first.
 */
export function moveCombatant(combat, id, direction) {
    const order = turnOrder(combat);
    const index = order.findIndex((combatant) => combatant.id === id);
    const neighbour = order[index + direction];
    if (index < 0 || !neighbour || neighbour.initiative !== order[index].initiative) return combat;
    const swapped = update(combat, id, { tieOrder: neighbour.tieOrder });
    return update(swapped, neighbour.id, { tieOrder: order[index].tieOrder });
}

const canAct = (combatant) => hasInitiative(combatant) && !isDefeated(combatant);

/**
 * Next combatant that can act, seen from the active one in the given direction (+1 or -1), and whether
 * the search passed the end of the order (new round) or its start (previous round).
 */
function neighbourTurn(combat, direction) {
    const order = turnOrder(combat).filter(hasInitiative);
    const position = order.findIndex((combatant) => combatant.id === combat.activeId);
    if (position < 0) return { active: order.find(canAct) ?? null, wrapped: false };
    for (let step = 1; step <= order.length; ++step) {
        const index = position + direction * step;
        const candidate = order[(index + order.length) % order.length];
        if (canAct(candidate)) return { active: candidate, wrapped: index < 0 || index >= order.length };
    }
    return { active: null, wrapped: false };
}

/** Starts round 1 with the highest initiative. Without any initiative the combat does not start. */
export function startCombat(combat) {
    const first = turnOrder(combat).find(canAct);
    return first ? { ...combat, round: FIRST_ROUND, activeId: first.id } : combat;
}

export function nextTurn(combat) {
    if (!isStarted(combat)) return startCombat(combat);
    const { active, wrapped } = neighbourTurn(combat, 1);
    if (!active) return combat;
    return { ...combat, activeId: active.id, round: combat.round + (wrapped ? 1 : 0) };
}

/** One turn back. Before the first turn of round 1 nothing changes. */
export function previousTurn(combat) {
    if (!isStarted(combat)) return combat;
    const { active, wrapped } = neighbourTurn(combat, -1);
    if (!active || (wrapped && combat.round === FIRST_ROUND)) return combat;
    return { ...combat, activeId: active.id, round: combat.round - (wrapped ? 1 : 0) };
}

/** Removes a combatant. When it is its turn, the next combatant gets the turn. */
export function withoutCombatant(combat, id) {
    const next = combat.activeId === id ? neighbourTurn(combat, 1).active : null;
    const activeId = combat.activeId === id ? (next && next.id !== id ? next.id : null) : combat.activeId;
    return { ...combat, activeId, combatants: combat.combatants.filter((combatant) => combatant.id !== id) };
}

/** Damage (negative) or healing (positive) of a monster, with the same rules as for player characters. */
export function withMonsterHitPointChange(combat, id, change) {
    const monster = combat.combatants.find((combatant) => combatant.id === id);
    if (!monster || monster.maxHitPoints == null) return combat;
    const { current, temporary } = applyHitPointChange(monster, change);
    return update(combat, id, { currentHitPoints: current, temporaryHitPoints: temporary });
}

/**
 * A wave of a prepared encounter joins the combat: every group as monsters (see withMonsters).
 * @param {{ groups: Array<{ name, monsterId, count, hitPoints, armorClass, initiativeBonus }> }} wave
 */
export function withWave(combat, wave, random = Math.random) {
    return wave.groups.reduce((result, group) => withMonsters(result, {
        name: group.name,
        monsterId: group.monsterId ?? null,
        count: group.count,
        armorClass: group.armorClass ?? null,
        hitDice: group.hitPoints ?? null,
        initiativeBonus: group.initiativeBonus ?? null,
    }, random), combat);
}

/** Text for the game log: rounds and monsters (defeated: no hit points left). */
export function combatSummary(combat) {
    const monsters = combat.combatants.filter((combatant) => combatant.kind !== COMBATANT_KIND.PLAYER);
    const monsterText = monsters.length === 0 ? 'keine Monster'
        : monsters.map((monster) => (monster.currentHitPoints != null && monster.currentHitPoints <= 0 ? `${monster.name} (besiegt)` : monster.name)).join(', ');
    return `Kampf beendet nach ${combat.round} ${combat.round === 1 ? 'Runde' : 'Runden'}. Monster: ${monsterText}.`;
}

/** Figures of the dashboard: monsters of the combat and the defeated ones among them. */
export function combatTally(combat) {
    const monsters = combat.combatants.filter((combatant) => combatant.kind !== COMBATANT_KIND.PLAYER);
    return { monsters: monsters.length, defeated: monsters.filter(isDefeated).length };
}

/** Ends the combat: monsters leave, players stay without initiative for the next combat. */
export function endCombat(combat) {
    return {
        ...EMPTY_COMBAT,
        nextNumber: combat.nextNumber,
        combatants: combat.combatants
            .filter((combatant) => combatant.kind === COMBATANT_KIND.PLAYER)
            .map((player) => ({ ...player, initiative: null })),
    };
}
