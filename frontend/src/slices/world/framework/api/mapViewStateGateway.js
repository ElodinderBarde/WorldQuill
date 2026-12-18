import { apiClient } from '@/core/framework/http/apiClient.js';
import { mapScopeUrl } from './mapScopeUrl.js';

const VIEW_STATE = 'view-state';

/** { stored, hiddenLayers, hiddenSymbols, hiddenMarkers, hiddenZones }: what the user hides on this map. */
export const getMapViewState = (scope) => apiClient.get(mapScopeUrl(scope, VIEW_STATE));

/** state: { hiddenLayers, hiddenSymbols, hiddenMarkers, hiddenZones }; replaces the stored state of the map. */
export const saveMapViewState = (scope, state) => apiClient.put(mapScopeUrl(scope, VIEW_STATE), state);
