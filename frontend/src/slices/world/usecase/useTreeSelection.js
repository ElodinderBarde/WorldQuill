import { useCallback, useMemo, useState } from 'react';

const isMultiSelectClick = (event) => event?.ctrlKey || event?.metaKey;

/**
 * Multiple selection in the tree: Ctrl+click (Cmd on macOS) adds or removes a row, a plain click selects one row.
 * nodesByKey: all nodes of the current tree; keys of rows that no longer exist are ignored.
 */
export function useTreeSelection(nodesByKey) {
    const [selectedKeys, setSelectedKeys] = useState(() => new Set());

    /** @returns true for a plain click (the caller opens the node), false for Ctrl+click */
    const click = useCallback((node, event) => {
        if (isMultiSelectClick(event)) {
            setSelectedKeys((current) => {
                const next = new Set(current);
                if (next.has(node.key)) next.delete(node.key);
                else next.add(node.key);
                return next;
            });
            return false;
        }
        setSelectedKeys(new Set([node.key]));
        return true;
    }, []);

    /** Nodes of a right click: the whole selection when the row belongs to it, else only this row. */
    const targetsOf = useCallback((node) => {
        if (selectedKeys.has(node.key) && selectedKeys.size > 1) {
            return [...selectedKeys].map((key) => nodesByKey.get(key)).filter(Boolean);
        }
        setSelectedKeys(new Set([node.key]));
        return [node];
    }, [selectedKeys, nodesByKey]);

    const selectedNodes = useMemo(
        () => [...selectedKeys].map((key) => nodesByKey.get(key)).filter(Boolean),
        [selectedKeys, nodesByKey],
    );

    const clear = useCallback(() => setSelectedKeys(new Set()), []);

    return { selectedKeys, selectedNodes, click, targetsOf, clear };
}
