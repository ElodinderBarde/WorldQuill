// Graph of the clan relations and of the factions above the clans. Pure functions, no React, no DOM.
// Layout: the factions on an inner circle, the clans on an outer circle; the clans of a faction stand together
// and near their faction, so the membership lines stay short.
// A faction and its core clan ("Kern-Clan", the same group under two names) are one node: the faction node carries
// the relations of the clan, and the clan has no node of its own.

export const GRAPH_SIZE = { width: 1000, height: 640 };
const CENTER = { x: GRAPH_SIZE.width / 2, y: GRAPH_SIZE.height / 2 };
const OUTER_RADIUS = 270;
const INNER_RADIUS = 120;
const FULL_TURN = 2 * Math.PI;
const START_ANGLE = -Math.PI / 2;
const SHARE_PER_WIDTH = 25;

export const NODE_KIND = { CLAN: 'clan', FACTION: 'faction', RELIGION: 'religion' };
export const EDGE_KIND = { RELATION: 'relation', MEMBER: 'member' };

const byName = (left, right) => left.name.localeCompare(right.name, 'de', { sensitivity: 'base' });
const round = (value) => Math.round(value * 10) / 10;

function onCircle(index, count, radius, offset = 0) {
    const angle = START_ANGLE + offset + (FULL_TURN * index) / Math.max(count, 1);
    return { x: round(CENTER.x + radius * Math.cos(angle)), y: round(CENTER.y + radius * Math.sin(angle)), angle };
}

/**
 * @param clans     [{ id, clan, factionId }]
 * @param factions  [{ id, name, kind: POLITICAL | RELIGIOUS, coreClanId }]
 * @param relations [{ sourceClanId, targetClanId, relation, sharePercent }]
 * @returns {{ nodes: Array<{ id, kind, refId, name, x, y, coreClanName? }>, edges: Array<{ id, kind, from, to, relation, share, width }> }}
 */
export function buildGraph(clans, factions, relations) {
    const sortedFactions = [...factions].sort(byName);
    const factionOrder = new Map(sortedFactions.map((faction, index) => [faction.id, index]));
    const noFaction = sortedFactions.length;
    const clanIds = new Set(clans.map((clan) => clan.id));
    // Core clan id -> node id of its faction; only clans that exist, so an unknown core clan changes nothing.
    const coreNode = new Map(sortedFactions
        .filter((faction) => faction.coreClanId != null && clanIds.has(faction.coreClanId))
        .map((faction) => [faction.coreClanId, `faction-${faction.id}`]));
    const nodeOfClan = (clanId) => coreNode.get(clanId) ?? `clan-${clanId}`;
    const clanName = (clan) => clan.clan ?? `Clan ${clan.id}`;
    const coreClanNames = new Map(clans.filter((clan) => coreNode.has(clan.id)).map((clan) => [coreNode.get(clan.id), clanName(clan)]));
    const sortedClans = clans
        .filter((clan) => !coreNode.has(clan.id))
        .map((clan) => ({ id: clan.id, name: clanName(clan), factionId: clan.factionId ?? null }))
        .sort((left, right) => (factionOrder.get(left.factionId) ?? noFaction) - (factionOrder.get(right.factionId) ?? noFaction)
            || byName(left, right));

    const clanNodes = sortedClans.map((clan, index) => ({
        id: `clan-${clan.id}`, kind: NODE_KIND.CLAN, refId: clan.id, name: clan.name, ...onCircle(index, sortedClans.length, OUTER_RADIUS),
    }));
    // Each faction stands in the direction of the middle of its clans (or evenly spread without clans).
    const factionNodes = sortedFactions.map((faction, index) => {
        const members = clanNodes.filter((node, clanIndex) => sortedClans[clanIndex].factionId === faction.id);
        const position = members.length > 0
            ? onCircle(0, 1, INNER_RADIUS, Math.atan2(
                members.reduce((sum, node) => sum + Math.sin(node.angle), 0),
                members.reduce((sum, node) => sum + Math.cos(node.angle), 0)) - START_ANGLE)
            : onCircle(index, sortedFactions.length, INNER_RADIUS);
        const id = `faction-${faction.id}`;
        return {
            id,
            kind: faction.kind === 'RELIGIOUS' ? NODE_KIND.RELIGION : NODE_KIND.FACTION,
            refId: faction.id,
            name: faction.name,
            x: position.x,
            y: position.y,
            ...(coreClanNames.has(id) ? { coreClanName: coreClanNames.get(id) } : {}),
        };
    });

    const relationEdges = relations
        .filter((relation) => clanIds.has(relation.sourceClanId) && clanIds.has(relation.targetClanId))
        // A relation between a faction and its own core clan would be a line from the node to itself.
        .filter((relation) => nodeOfClan(relation.sourceClanId) !== nodeOfClan(relation.targetClanId))
        .map((relation) => ({
            id: `rel-${relation.sourceClanId}-${relation.targetClanId}`,
            kind: EDGE_KIND.RELATION,
            from: nodeOfClan(relation.sourceClanId),
            to: nodeOfClan(relation.targetClanId),
            relation: relation.relation,
            share: relation.sharePercent,
            width: 1 + Math.abs(relation.sharePercent) / SHARE_PER_WIDTH,
        }));
    const knownFactions = new Set(factionNodes.map((node) => node.refId));
    const memberEdges = sortedClans
        .filter((clan) => clan.factionId != null && knownFactions.has(clan.factionId))
        .map((clan) => ({ id: `member-${clan.id}`, kind: EDGE_KIND.MEMBER, from: `clan-${clan.id}`, to: `faction-${clan.factionId}`, width: 1 }));

    return {
        nodes: [...factionNodes, ...clanNodes.map(({ id, kind, refId, name, x, y }) => ({ id, kind, refId, name, x, y }))],
        edges: [...memberEdges, ...relationEdges],
    };
}

/** Ids of the node and of its direct neighbours (highlight while the mouse is over a node). */
export function neighbourhood(graph, nodeId) {
    const ids = new Set([nodeId]);
    graph.edges.forEach((edge) => {
        if (edge.from === nodeId) ids.add(edge.to);
        if (edge.to === nodeId) ids.add(edge.from);
    });
    return ids;
}
