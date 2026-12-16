import { useEffect, useSyncExternalStore } from 'react';
import {
    deleteOwnMapSymbol, getOwnMapSymbolContent, getOwnMapSymbols, renameOwnMapSymbol, uploadOwnMapSymbol,
} from '../framework/api/ownMapSymbolGateway.js';
import { isSvgFile, rasterizeSvg } from '../framework/canvas/rasterizeSvg.js';
import { registerOwnSymbols } from '../adapter/ownMapSymbols.js';

// One store per page: every marker icon reads the same symbols; the list loads once.
const listeners = new Set();
let symbols = [];
let loading = null;

function publish(next) {
    symbols = next;
    registerOwnSymbols(symbols);
    listeners.forEach((listener) => listener());
}

async function loadImage(symbol) {
    try {
        const url = URL.createObjectURL(await getOwnMapSymbolContent(symbol.symbolKey));
        publish(symbols.map((entry) => (entry.id === symbol.id ? { ...entry, src: url } : entry)));
    } catch (err) {
        console.error('Kartensymbol nicht geladen:', err);
    }
}

function load() {
    if (!loading) {
        loading = getOwnMapSymbols()
            .then((list) => {
                publish((Array.isArray(list) ? list : []).map((symbol) => ({ ...symbol, src: null })));
                symbols.forEach(loadImage);
            })
            .catch((err) => {
                loading = null;
                console.error('Eigene Kartensymbole nicht geladen:', err);
            });
    }
    return loading;
}

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

const snapshot = () => symbols;

async function upload(file, name) {
    const isSvg = isSvgFile(file);
    const image = isSvg ? await rasterizeSvg(file) : file;
    const saved = await uploadOwnMapSymbol(image, name, isSvg ? `${name}.png` : file.name);
    const entry = { ...saved, src: null };
    publish([...symbols, entry]);
    await loadImage(entry);
    return saved;
}

async function rename(symbol, name) {
    const saved = await renameOwnMapSymbol(symbol.id, name);
    publish(symbols.map((entry) => (entry.id === symbol.id ? { ...entry, name: saved.name } : entry)));
}

async function remove(symbol) {
    await deleteOwnMapSymbol(symbol.id);
    if (symbol.src) URL.revokeObjectURL(symbol.src);
    publish(symbols.filter((entry) => entry.id !== symbol.id));
}

/**
 * Own map symbols of the user: [{ id, symbolKey, flag, name, src }] (src null while the image loads).
 * Components that show markers call it, so that they render again when the images arrive.
 */
export function useOwnMapSymbols() {
    useEffect(() => { load(); }, []);
    const list = useSyncExternalStore(subscribe, snapshot);
    return { symbols: list, upload, rename, remove };
}
