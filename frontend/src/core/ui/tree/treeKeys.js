/** Keys of all nodes up to the given depth (0 = none): the rows that are open at the start. */
export function keysUpToDepth(nodes, maxDepth, depth = 0) {
    if (!nodes || depth >= maxDepth) return [];
    return nodes.flatMap((node) => [node.key, ...keysUpToDepth(node.children, maxDepth, depth + 1)]);
}
