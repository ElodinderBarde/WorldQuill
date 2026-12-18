// scope: { kind: 'place' | 'world' | 'floor' | 'drawnFloor', id } (see adapter/mapFrames.js).
const SCOPE_PATH = { place: 'locations', world: 'worlds', floor: 'floors', drawnFloor: 'drawn-floors' };

/** URL of the markers or zones of one map, for example /api/worlds/1/zones. */
export const mapScopeUrl = (scope, resource) => `/api/${SCOPE_PATH[scope.kind]}/${scope.id}/${resource}`;
