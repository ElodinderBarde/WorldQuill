import { useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import {
    createJobPosition, createShopType, deleteJobPosition, deleteShopType, getShopCatalog, linkJobPosition,
    renameJobPosition, renameShopType, unlinkJobPosition,
} from '../framework/api/adminGateway.js';
import {
    EMPTY_CATALOG, addablePositions, filterShopTypes, findPositionByName, isInUse, positionsOf, shopTypeCountByPosition,
    stampKey, usageText,
} from '../usecase/shopCatalog.js';
import { useChange } from './useChange.js';

const sameName = (a, b) => a.trim().localeCompare(b.trim(), 'de', { sensitivity: 'base' }) === 0;

/** Text field with a button; the field empties after a successful submit. */
function NameForm({ label, buttonText, onSubmit, list }) {
    const [name, setName] = useState('');
    const submit = async (event) => {
        event.preventDefault();
        if (name.trim() && await onSubmit(name.trim())) setName('');
    };
    return (
        <form className="admin-panel__row" onSubmit={submit}>
            <input value={name} placeholder={label} aria-label={label} list={list} onChange={(event) => setName(event.target.value)} />
            <button type="submit" disabled={!name.trim()}>{buttonText}</button>
        </form>
    );
}

function StampKeyHint({ currentName, draftName }) {
    const currentKey = stampKey(currentName);
    const draftKey = stampKey(draftName);
    if (!draftName.trim() || draftKey === currentKey) {
        return <p className="admin-panel__hint">Karten-Stempel finden diesen Ladentyp über den Schlüssel „{currentKey}“.</p>;
    }
    return (
        <p className="admin-panel__warning">
            Der Stempel-Schlüssel ändert sich von „{currentKey}“ zu „{draftKey}“. Karten-Stempel mit dem alten Schlüssel
            finden diesen Ladentyp beim nächsten Veröffentlichen nicht mehr. Bestehende Läden behalten ihn.
        </p>
    );
}

function ShopTypeDetail({ shopType, positions, change, onDeleted }) {
    const [draftName, setDraftName] = useState(shopType.name.trim());
    const linked = positionsOf(shopType, positions);
    const addable = addablePositions(shopType, positions);
    const listId = `shop-catalog-positions-${shopType.id}`;
    const inUse = isInUse(shopType);

    const rename = (event) => {
        event.preventDefault();
        change(() => renameShopType(shopType.id, draftName.trim()));
    };
    const remove = async () => {
        if (!window.confirm(`Ladentyp „${shopType.name.trim()}“ löschen?`)) return;
        if (await change(() => deleteShopType(shopType.id))) onDeleted();
    };
    const addPosition = async (name) => {
        const known = findPositionByName(positions, name);
        if (known) return change(() => linkJobPosition(shopType.id, known.id));
        if (!window.confirm(`Die Position „${name}“ gibt es noch nicht. Neu anlegen und zuordnen?`)) return false;
        return change(async () => {
            const created = await createJobPosition(name);
            const position = findPositionByName(created.positions, name);
            return position ? linkJobPosition(shopType.id, position.id) : created;
        });
    };

    return (
        <div className="shop-catalog__detail">
            <form className="admin-panel__row" onSubmit={rename}>
                <input value={draftName} aria-label="Name des Ladentyps" maxLength={45} onChange={(event) => setDraftName(event.target.value)} />
                <button type="submit" disabled={!draftName.trim() || draftName.trim() === shopType.name}>Umbenennen</button>
                <button type="button" onClick={remove} disabled={inUse}
                        title={inUse ? 'Läden oder Siedlungsregeln verwenden den Ladentyp. Er kann nur umbenannt werden.' : 'Ladentyp löschen'}>
                    Löschen
                </button>
            </form>
            <StampKeyHint currentName={shopType.name} draftName={draftName} />
            <p className="admin-panel__hint">Verwendet von (alle Benutzer): {usageText(shopType)}</p>
            <h3>Positionen</h3>
            {linked.length === 0 && <p className="admin-panel__hint">Keine Position: Der Generator stellt nur einen Besitzer ein.</p>}
            <ul className="shop-catalog__chips">
                {linked.map((position) => (
                    <li key={position.id} className="shop-catalog__chip">
                        {position.name}
                        <button type="button" aria-label={`${position.name} entfernen`} title="Entfernen"
                                onClick={() => change(() => unlinkJobPosition(shopType.id, position.id))}>✕</button>
                    </li>
                ))}
            </ul>
            <NameForm label="Position hinzufügen" buttonText="Hinzufügen" list={listId} onSubmit={addPosition} />
            <datalist id={listId}>
                {addable.map((position) => <option key={position.id} value={position.name} />)}
            </datalist>
        </div>
    );
}

function JobPositionRow({ position, shopTypeCount, change }) {
    const [draftName, setDraftName] = useState(null);
    const editing = draftName !== null;

    const save = async (event) => {
        event.preventDefault();
        if (await change(() => renameJobPosition(position.id, draftName.trim()))) setDraftName(null);
    };
    const remove = () => {
        const linkText = shopTypeCount > 0 ? ` Sie wird aus ${shopTypeCount} ${shopTypeCount === 1 ? 'Ladentyp' : 'Ladentypen'} entfernt.` : '';
        if (!window.confirm(`Position „${position.name}“ löschen?${linkText}`)) return;
        change(() => deleteJobPosition(position.id));
    };

    if (editing) {
        return (
            <li>
                <form className="admin-entries__actions" onSubmit={save}>
                    <input value={draftName} aria-label={`Neuer Name für ${position.name}`} maxLength={50} autoFocus
                           onChange={(event) => setDraftName(event.target.value)} />
                    <button type="submit" disabled={!draftName.trim()}>Speichern</button>
                    <button type="button" onClick={() => setDraftName(null)}>Abbrechen</button>
                </form>
            </li>
        );
    }
    return (
        <li>
            <span>{position.name}<small className="admin-panel__hint"> · {shopTypeCount}</small></span>
            <span className="admin-entries__actions">
                <button type="button" onClick={() => setDraftName(position.name)}>Umbenennen</button>
                <button type="button" onClick={remove} title="Löschen" aria-label={`${position.name} löschen`}>✕</button>
            </span>
        </li>
    );
}

/**
 * Shop types and the job positions they hire. The catalog applies to all users; every change answers with the whole
 * catalog, so the page replaces its data with the answer.
 */
export default function ShopCatalogPanel() {
    const { data, setData, loading, error: loadError } = useResource(getShopCatalog, EMPTY_CATALOG);
    const { error, run } = useChange();
    const [query, setQuery] = useState('');
    const [withoutPosition, setWithoutPosition] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const catalog = data ?? EMPTY_CATALOG;
    const shown = filterShopTypes(catalog.shopTypes, { query, withoutPosition });
    const selected = catalog.shopTypes.find((type) => type.id === selectedId);
    const typeCounts = shopTypeCountByPosition(catalog.shopTypes);
    const withoutPositionCount = filterShopTypes(catalog.shopTypes, { withoutPosition: true }).length;

    const change = (call) => run(async () => setData(await call()));
    const addShopType = (name) => run(async () => {
        const next = await createShopType(name);
        setData(next);
        setSelectedId(next.shopTypes.find((type) => sameName(type.name, name))?.id ?? null);
    });

    return (
        <section className="admin-panel admin-panel--wide">
            <h2>Ladentypen und Positionen</h2>
            <p className="admin-panel__hint">
                Gilt für alle Benutzer. Der Generator stellt in einem veröffentlichten Laden nur Personal mit den Positionen seines
                Ladentyps ein. Einen Ladentyp, den Läden oder Siedlungsregeln verwenden, kann man nur umbenennen, nicht löschen.
            </p>
            {(loadError || error) && <p className="admin-panel__error">{error ?? loadError.message}</p>}
            <div className="shop-catalog">
                <div className="shop-catalog__types">
                    <div className="admin-panel__row">
                        <input value={query} placeholder="Ladentyp suchen" aria-label="Ladentyp suchen" onChange={(event) => setQuery(event.target.value)} />
                        <label className="admin-panel__check">
                            <input type="checkbox" checked={withoutPosition} onChange={(event) => setWithoutPosition(event.target.checked)} />
                            Ohne Position ({withoutPositionCount})
                        </label>
                        <small className="admin-panel__hint">{loading ? 'Lädt …' : `${shown.length} von ${catalog.shopTypes.length}`}</small>
                    </div>
                    <ul className="shop-catalog__list">
                        {shown.map((type) => (
                            <li key={type.id}>
                                <button type="button" aria-pressed={type.id === selectedId}
                                        className={type.id === selectedId ? 'shop-catalog__type shop-catalog__type--selected' : 'shop-catalog__type'}
                                        onClick={() => setSelectedId(type.id)}>
                                    <span>{type.name}</span>
                                    <small className="admin-panel__hint">{type.positionIds.length} Pos. · {usageText(type)}</small>
                                </button>
                            </li>
                        ))}
                    </ul>
                    <NameForm label="Neuer Ladentyp" buttonText="Anlegen" onSubmit={addShopType} />
                </div>
                {selected
                    ? <ShopTypeDetail key={selected.id} shopType={selected} positions={catalog.positions} change={change}
                                      onDeleted={() => setSelectedId(null)} />
                    : <p className="shop-catalog__detail admin-panel__hint">Ladentyp links wählen, um seine Positionen zu bearbeiten.</p>}
            </div>
            <h3>Positionen ({catalog.positions.length})</h3>
            <p className="admin-panel__hint">
                Allgemeine Positionen für alle Benutzer; daneben legt jeder Benutzer eigene Positionen an (Einstellungen, „Positionen“).
                Die Zahl nennt die Ladentypen mit dieser Position. Löschen entfernt die Position auch aus diesen Ladentypen; eine Position,
                die ein NPC hat, kann man nur umbenennen.
            </p>
            <ul className="admin-entries">
                {catalog.positions.map((position) => (
                    <JobPositionRow key={position.id} position={position} shopTypeCount={typeCounts.get(position.id) ?? 0} change={change} />
                ))}
            </ul>
            <NameForm label="Neue Position" buttonText="Anlegen" onSubmit={(name) => change(() => createJobPosition(name))} />
        </section>
    );
}
