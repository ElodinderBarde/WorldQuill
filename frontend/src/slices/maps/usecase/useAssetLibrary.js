import { useCallback, useEffect, useMemo, useState } from 'react';

import {
    deleteMapAsset, getMapAssets, replaceMapAssetFile, saveMapAssetOrder, updateMapAsset, uploadMapAsset,
} from '../framework/api/mapAssetGateway.js';
import { ALL_CATEGORIES, matchesCategory } from './assetCategories.js';

/** Filter value: assets of every style. */
export const ALL_STYLES = '';
/** Look of the shipped stamps that new maps use first. */
export const DEFAULT_STYLE = 'Standard';

/**
 * Asset library of the editor. All assets are loaded once (the canvas needs them for the stamps of the map,
 * whatever the filter); section, search and map type filter only the view.
 */
export function useAssetLibrary(mapType) {
    const [assets, setAssets] = useState([]);
    const [section, setSectionState] = useState('BUILDING');
    const [category, setCategory] = useState(ALL_CATEGORIES);
    const [search, setSearch] = useState('');
    const [onlyFitting, setOnlyFitting] = useState(true);
    const [style, setStyle] = useState(ALL_STYLES);
    const [error, setError] = useState(null);
    // The first answer arrived: a stamp whose asset is still missing then is really gone (placeholder).
    const [loaded, setLoaded] = useState(false);

    const reload = useCallback(async () => {
        try {
            setAssets(await getMapAssets());
            setLoaded(true);
            setError(null);
        } catch (err) {
            setError(err.message);
        }
    }, []);

    useEffect(() => {
        reload();
    }, [reload]);

    // The subcategories belong to one section: a new section shows all of its assets again.
    const setSection = useCallback((next) => {
        setSectionState(next);
        setCategory(ALL_CATEGORIES);
    }, []);

    const byId = useMemo(() => new Map(assets.map((asset) => [asset.id, asset])), [assets]);

    /** Styles of the section, the default style first. */
    const styles = useMemo(() => [...new Set(assets.filter((asset) => asset.section === section).map((asset) => asset.style))]
        .sort((a, b) => (a === DEFAULT_STYLE ? -1 : b === DEFAULT_STYLE ? 1 : a.localeCompare(b))), [assets, section]);

    const visible = useMemo(() => {
        const needle = search.trim().toLowerCase();
        return assets
            .filter((asset) => asset.section === section)
            .filter((asset) => !onlyFitting || !mapType || asset.mapTypes.length === 0 || asset.mapTypes.includes(mapType))
            .filter((asset) => style === ALL_STYLES || asset.style === style)
            .filter((asset) => matchesCategory(asset, category))
            .filter((asset) => !needle || asset.name.toLowerCase().includes(needle) || asset.style.toLowerCase().includes(needle));
    }, [assets, section, search, onlyFitting, mapType, style, category]);

    const brushes = useMemo(() => assets.filter((asset) => asset.section === 'BRUSH'), [assets]);
    const textures = useMemo(() => assets.filter((asset) => asset.section === 'TEXTURE'), [assets]);

    /** New order of the visible assets of the section (drag and drop). Hidden assets keep their place behind. */
    const reorder = useCallback(async (orderedIds) => {
        const inSection = assets.filter((asset) => asset.section === section);
        const rest = inSection.filter((asset) => !orderedIds.includes(asset.id)).map((asset) => asset.id);
        const fullOrder = [...orderedIds, ...rest];
        const inSectionById = new Map(inSection.map((asset) => [asset.id, asset]));
        setAssets((current) => [
            ...current.filter((asset) => asset.section !== section),
            ...fullOrder.map((id) => inSectionById.get(id)),
        ]);
        try {
            await saveMapAssetOrder(section, fullOrder);
        } catch (err) {
            setError(`Reihenfolge nicht gespeichert: ${err.message}`);
            reload();
        }
    }, [assets, section, reload]);

    const upload = useCallback(async (data, file, fileName, onProgress) => {
        const asset = await uploadMapAsset(data, file, fileName, onProgress);
        setAssets((current) => [...current, asset]);
        return asset;
    }, []);

    const replaceInList = (asset) => setAssets((current) => current.map((entry) => (entry.id === asset.id ? asset : entry)));

    const update = useCallback(async (assetId, data) => replaceInList(await updateMapAsset(assetId, data)), []);

    const replaceFile = useCallback(async (assetId, file, fileName) => replaceInList(await replaceMapAssetFile(assetId, file, fileName)), []);

    const remove = useCallback(async (assetId) => {
        await deleteMapAsset(assetId);
        setAssets((current) => current.filter((asset) => asset.id !== assetId));
    }, []);

    return {
        assets, byId, loaded, visible, brushes, textures, section, setSection, category, setCategory, search, setSearch, onlyFitting, setOnlyFitting,
        style, setStyle, styles,
        error, setError, reload, reorder, upload, update, replaceFile, remove,
    };
}
