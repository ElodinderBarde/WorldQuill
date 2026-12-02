// Layout of a family tree around one NPC. Pure functions, no React: the SVG component only draws the result.
//
// Every relative has a role for the source NPC (backend RelationType). The role gives the generation (row):
// grandparents -2, parents -1, source, partner and siblings 0, children +1, grandchildren +2.
// Edges: "union" joins partners, "descent" leads from a parent group down to its children,
// "indirect" (dashed) marks a link whose middle generation is missing or that is by marriage only.

export const RELATION = {
    SOURCE: 'SOURCE',
    PARTNER: 'PARTNER',
    PARENT: 'PARENT',
    CHILD: 'CHILD',
    SIBLING: 'SIBLING',
    GRANDPARENT: 'GRANDPARENT',
    GRANDCHILD: 'GRANDCHILD',
    PARENT_IN_LAW: 'PARENT_IN_LAW',
    CHILD_IN_LAW: 'CHILD_IN_LAW',
    SIBLING_IN_LAW: 'SIBLING_IN_LAW',
};

export const EDGE_KIND = { UNION: 'union', DESCENT: 'descent', INDIRECT: 'indirect' };

export const TREE_GEOMETRY = {
    nodeWidth: 150,
    nodeHeight: 46,
    horizontalGap: 24,
    verticalGap: 60,
    padding: 16,
};

const GENERATION = {
    GRANDPARENT: -2,
    PARENT: -1,
    PARENT_IN_LAW: -1,
    SIBLING: 0,
    SOURCE: 0,
    PARTNER: 0,
    SIBLING_IN_LAW: 0,
    CHILD: 1,
    CHILD_IN_LAW: 1,
    GRANDCHILD: 2,
};

// Position inside a row: blood relatives left, relatives by marriage right of the person they married into.
const ROW_ORDER = {
    GRANDPARENT: 0,
    PARENT: 0,
    PARENT_IN_LAW: 1,
    SIBLING: 0,
    SOURCE: 1,
    PARTNER: 2,
    SIBLING_IN_LAW: 3,
    CHILD: 0,
    CHILD_IN_LAW: 1,
    GRANDCHILD: 0,
};

const HALF = 2;

const centerX = (node) => node.x + node.width / HALF;
const centerY = (node) => node.y + node.height / HALF;

/** Point below the middle of a group: start of the lines to its children. */
function anchorBelow(nodes) {
    const sumOfCenters = nodes.reduce((sum, node) => sum + centerX(node), 0);
    return { x: sumOfCenters / nodes.length, y: Math.max(...nodes.map((node) => node.y + node.height)) };
}

function descent(key, kind, from, child, geometry) {
    const busY = child.y - geometry.verticalGap / HALF;
    return {
        key,
        kind,
        points: [from, { x: from.x, y: busY }, { x: centerX(child), y: busY }, { x: centerX(child), y: child.y }],
    };
}

function sideBySide(key, kind, left, right) {
    return {
        key,
        kind,
        points: [{ x: left.x + left.width, y: centerY(left) }, { x: right.x, y: centerY(right) }],
    };
}

function placeNodes(people, geometry) {
    const generations = [...new Set(people.map((person) => GENERATION[person.role]))].sort((a, b) => a - b);
    const rows = generations.map((generation) => people
        .filter((person) => GENERATION[person.role] === generation)
        .sort((a, b) => ROW_ORDER[a.role] - ROW_ORDER[b.role]));
    const rowWidth = (row) => row.length * geometry.nodeWidth + (row.length - 1) * geometry.horizontalGap;
    const contentWidth = Math.max(...rows.map(rowWidth));

    const nodes = rows.flatMap((row, rowIndex) => {
        const left = geometry.padding + (contentWidth - rowWidth(row)) / HALF;
        const top = geometry.padding + rowIndex * (geometry.nodeHeight + geometry.verticalGap);
        return row.map((person, index) => ({
            ...person,
            x: left + index * (geometry.nodeWidth + geometry.horizontalGap),
            y: top,
            width: geometry.nodeWidth,
            height: geometry.nodeHeight,
        }));
    });
    return {
        nodes,
        width: contentWidth + HALF * geometry.padding,
        height: rows.length * geometry.nodeHeight + (rows.length - 1) * geometry.verticalGap + HALF * geometry.padding,
    };
}

function buildEdges(nodes, geometry) {
    const byRole = (role) => nodes.filter((node) => node.role === role);
    const [source] = byRole(RELATION.SOURCE);
    const [partner] = byRole(RELATION.PARTNER);
    const parents = byRole(RELATION.PARENT);
    const siblings = byRole(RELATION.SIBLING);
    const children = byRole(RELATION.CHILD);
    const childrenInLaw = byRole(RELATION.CHILD_IN_LAW);
    const couple = partner ? [source, partner] : [source];
    const edges = [];

    if (partner) edges.push(sideBySide(`union-${partner.key}`, EDGE_KIND.UNION, source, partner));

    // Source and siblings hang on the parents; without parents the siblings still share one bar.
    const parentAnchor = parents.length > 0
        ? anchorBelow(parents)
        : { x: anchorBelow([source, ...siblings]).x, y: source.y - geometry.verticalGap / HALF };
    if (parents.length > 0 || siblings.length > 0) {
        [source, ...siblings].forEach((child) =>
            edges.push(descent(`parents-${child.key}`, EDGE_KIND.DESCENT, parentAnchor, child, geometry)));
    }

    const parentsInLaw = byRole(RELATION.PARENT_IN_LAW);
    if (parentsInLaw.length > 0) {
        const target = partner ?? source;
        const kind = partner ? EDGE_KIND.DESCENT : EDGE_KIND.INDIRECT;
        edges.push(descent(`parents-in-law-${target.key}`, kind, anchorBelow(parentsInLaw), target, geometry));
    }

    const grandparents = byRole(RELATION.GRANDPARENT);
    if (grandparents.length > 0) {
        const targets = parents.length > 0 ? parents : [source];
        const kind = parents.length > 0 ? EDGE_KIND.DESCENT : EDGE_KIND.INDIRECT;
        targets.forEach((target) =>
            edges.push(descent(`grandparents-${target.key}`, kind, anchorBelow(grandparents), target, geometry)));
    }

    // Siblings-in-law stand right of the partner in a dashed chain.
    byRole(RELATION.SIBLING_IN_LAW).reduce((left, sibling) => {
        edges.push(sideBySide(`sibling-in-law-${sibling.key}`, EDGE_KIND.INDIRECT, left, sibling));
        return sibling;
    }, partner ?? source);

    children.forEach((child) =>
        edges.push(descent(`children-${child.key}`, EDGE_KIND.DESCENT, anchorBelow(couple), child, geometry)));

    childrenInLaw.reduce((left, childInLaw) => {
        edges.push(left
            ? sideBySide(`child-in-law-${childInLaw.key}`, EDGE_KIND.INDIRECT, left, childInLaw)
            : descent(`child-in-law-${childInLaw.key}`, EDGE_KIND.INDIRECT, anchorBelow(couple), childInLaw, geometry));
        return childInLaw;
    }, children.at(-1));

    const grandchildren = byRole(RELATION.GRANDCHILD);
    grandchildren.forEach((grandchild) => edges.push(children.length > 0
        ? descent(`grandchildren-${grandchild.key}`, EDGE_KIND.DESCENT,
            anchorBelow([...children, ...childrenInLaw]), grandchild, geometry)
        : descent(`grandchildren-${grandchild.key}`, EDGE_KIND.INDIRECT, anchorBelow(couple), grandchild, geometry)));

    return edges;
}

/** Node key of the generated NPC itself; the relatives keep their own keys. */
export const SOURCE_NODE_KEY = 'source';

/**
 * @param {{ name: string, age?: number }} source the NPC in the middle of the tree
 * @param {Array<{ key: string, relationType: string, name: string, age?: number }>} relatives
 *        relationType: what the relative is for the source NPC
 * @returns {{ width, height, nodes: Array, edges: Array<{ key, kind, points: Array<{x, y}> }> }}
 */
export function layoutFamilyTree(source, relatives, geometry = TREE_GEOMETRY) {
    const people = [
        { key: SOURCE_NODE_KEY, role: RELATION.SOURCE, name: source.name, age: source.age },
        ...relatives
            .filter((relative) => GENERATION[relative.relationType] !== undefined)
            .map((relative) => ({ key: relative.key, role: relative.relationType, name: relative.name, age: relative.age })),
    ];
    const { nodes, width, height } = placeNodes(people, geometry);
    return { width, height, nodes, edges: buildEdges(nodes, geometry) };
}
