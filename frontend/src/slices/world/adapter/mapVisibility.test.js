import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    EMPTY_VIEW_STATE, hiddenSummary, isMarkerShown, isZoneShown, legacyViewState, markerListTree, normalizeViewState,
    resolveVisibility, showAllViewState, toggleLayerInViewState, toggleViewState, zoneListTree,
} from './mapVisibility.js';
import { withHighlighted } from '../usecase/mapHighlight.js';

const BUILDINGS = { id: 1, name: 'Gebäude' };
const HOUSES = { id: 2, name: 'Wohnhäuser', hiddenByDefault: true };
const LAYERS = [BUILDINGS, HOUSES];
const TAVERN = { id: 10, label: 'Goldener Krug', flag: 'taverne', layerId: 1 };
const SMITH = { id: 11, label: 'Amboss', flag: 'schmied', layerId: 1 };
const HOUSE = { id: 12, label: 'Haus 1', flag: 'taverne', layerId: 2 };
const PIN = { id: 13, label: 'Treffpunkt', flag: '', layerId: null };
const MARKERS = [TAVERN, SMITH, HOUSE, PIN];
// Like groupMarkersBySymbol: one group per flag, in order of appearance.
const bySymbol = (markers) => [...new Set(markers.map((marker) => marker.flag))]
    .map((flag) => ({ flag, label: flag || 'Pins', markers: markers.filter((marker) => marker.flag === flag) }));
const HARBOUR = { id: 20, name: 'Hafen', layerId: 1 };
const REALM = { id: 21, name: 'Reich', layerId: null };

test('a new map hides only the layers hidden by default', () => {
    const visibility = resolveVisibility(EMPTY_VIEW_STATE, LAYERS);

    assert.deepEqual(MARKERS.filter((marker) => isMarkerShown(marker, visibility)), [TAVERN, SMITH, PIN]);
    assert.equal(hiddenSummary(visibility, MARKERS, []), '1 Ebene(n) aus');
});

test('layer, sub-group and single element each hide their markers', () => {
    let state = toggleLayerInViewState(EMPTY_VIEW_STATE, '2', LAYERS);
    state = toggleViewState(state, 'hiddenSymbols', '1|schmied');
    state = toggleViewState(state, 'hiddenMarkers', PIN.id);
    const visibility = resolveVisibility(state, LAYERS);

    assert.deepEqual(MARKERS.filter((marker) => isMarkerShown(marker, visibility)), [TAVERN, HOUSE],
        'the toggle shows the layer "Wohnhäuser"');
    assert.equal(hiddenSummary(visibility, MARKERS, []), '1 Untergruppe(n), 1 Element(e) aus');
    assert.deepEqual(toggleViewState(state, 'hiddenMarkers', PIN.id).hiddenMarkers, [], 'a second click shows it again');
});

test('a toggle of a deleted layer drops out', () => {
    const state = toggleLayerInViewState({ ...EMPTY_VIEW_STATE, hiddenLayers: ['99'] }, '1', LAYERS);

    assert.deepEqual(state.hiddenLayers, ['1']);
});

test('the marker list groups by layer and symbol and keeps hidden markers with their state', () => {
    const state = { ...EMPTY_VIEW_STATE, hiddenSymbols: ['1|schmied'], hiddenMarkers: [TAVERN.id] };
    const tree = markerListTree(MARKERS, LAYERS, resolveVisibility(state, LAYERS), bySymbol);

    assert.deepEqual(tree.map((layer) => [layer.name, layer.hidden, layer.count, layer.shownCount]), [
        ['Gebäude', false, 2, 0], ['Wohnhäuser', true, 1, 0], ['Ohne Ebene', false, 1, 1],
    ]);
    const buildings = tree[0];
    assert.equal(buildings.groups.find((group) => group.key === '1|schmied').hidden, true);
    const tavernEntry = buildings.groups.find((group) => group.key === '1|taverne').entries[0];
    assert.deepEqual([tavernEntry.hidden, tavernEntry.shown], [true, false]);
    assert.equal(tree[1].groups[0].entries[0].shown, false, 'a marker on a hidden layer is not shown');
});

test('zones follow their layer and their own switch', () => {
    const state = toggleViewState(EMPTY_VIEW_STATE, 'hiddenZones', REALM.id);
    const visibility = resolveVisibility(state, LAYERS);

    assert.deepEqual([HARBOUR, REALM].filter((zone) => isZoneShown(zone, visibility)), [HARBOUR]);
    assert.deepEqual(zoneListTree([HARBOUR, REALM], LAYERS, visibility)
        .map((layer) => [layer.name, layer.shownCount, layer.entries.map((entry) => entry.hidden)]),
    [['Gebäude', 1, [false]], ['Ohne Ebene', 0, [true]]]);
});

test('a hidden marker that is highlighted is shown with the hint (step 206)', () => {
    const visibility = resolveVisibility(toggleViewState(EMPTY_VIEW_STATE, 'hiddenMarkers', PIN.id), LAYERS);
    const shown = MARKERS.filter((marker) => isMarkerShown(marker, visibility));
    const result = withHighlighted(shown, PIN);

    assert.equal(result.revealed, true);
    assert.ok(result.items.includes(PIN));
});

test('show all keeps only the toggles of the layers hidden by default; old values become a full state', () => {
    assert.deepEqual(showAllViewState(LAYERS), { ...EMPTY_VIEW_STATE, hiddenLayers: ['2'] });
    assert.deepEqual(legacyViewState(['1'], null), { ...EMPTY_VIEW_STATE, hiddenLayers: ['1'] });
    assert.deepEqual(normalizeViewState({ stored: true, hiddenMarkers: [3] }), { ...EMPTY_VIEW_STATE, hiddenMarkers: [3] });
});
