// Panels of the open board as tabs on narrow screens. Reads the DOM of the grid; GridStack has no titles.

const HEADING_SELECTOR = 'h1, h2, h3, h4, legend';
const ITEM_SELECTOR = ':scope > .grid-stack-item';
export const TABS_CLASS = 'is-panel-tabs';
export const ACTIVE_PANEL_CLASS = 'is-active-panel';

/** Key of a panel: its GridStack id, else its position on the page (stable while the page is open). */
const panelKey = (item, index) => item.getAttribute('gs-id') || `panel-${index}`;

/** Panels of the grid element in page order (top to bottom, left to right): [{ key, label }]. */
export function panelsOf(gridElement) {
    if (!gridElement) return [];
    const items = [...gridElement.querySelectorAll(ITEM_SELECTOR)];
    const keyed = items.map((item, index) => ({ item, key: panelKey(item, index) }));
    const byPosition = (left, right) => (Number(left.item.getAttribute('gs-y')) - Number(right.item.getAttribute('gs-y')))
        || (Number(left.item.getAttribute('gs-x')) - Number(right.item.getAttribute('gs-x')));
    return keyed.sort(byPosition).map(({ item, key }, index) => ({
        key,
        label: item.dataset.panelTitle || item.querySelector(HEADING_SELECTOR)?.textContent?.trim() || `Panel ${index + 1}`,
    }));
}

/** Shows only the panel with activeKey; null shows all panels again. */
export function showPanel(gridElement, activeKey) {
    if (!gridElement) return;
    gridElement.classList.toggle(TABS_CLASS, activeKey != null);
    [...gridElement.querySelectorAll(ITEM_SELECTOR)].forEach((item, index) => {
        item.classList.toggle(ACTIVE_PANEL_CLASS, panelKey(item, index) === activeKey);
    });
}
