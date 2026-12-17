import { useCallback, useRef, useState } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import {
    copyTemplateTo, deleteSharedListEntry, getAdminUsers, getFeatureFlags, getSharedListAdminEntries, getUpdateStatus, getUserStatistics,
    setSharedListEntryHidden, updateAdminUser, updateFeatureFlag,
} from '../framework/api/adminGateway.js';
import { ROLES, useAccess } from '../usecase/access.js';
import {
    ALL_CREATORS, ENTRY_ORDER, SHARED_LISTS, creatorOptions, entryText, filterAdminEntries, sortAdminEntries,
    sortedByUsername,
} from '../usecase/sharedLists.js';
import { ACTIVITY_COLUMNS, ALL_USERS, ONLY_TESTERS, filterStatistics, statisticsTotal } from '../usecase/userStatistics.js';
import ShopCatalogPanel from './ShopCatalogPanel.jsx';
import LoginLogPanel from './LoginLogPanel.jsx';
import ActiveUsersPanel from './ActiveUsersPanel.jsx';
import { useChange } from './useChange.js';
import './Admin.css';

const NO_ENTRIES = [];
const ONLY_ADMINS = '';

const FEATURE_LABELS = {
    ITEM_BOARD: 'Itemboard',
    MONSTER_BOARD: 'Monster',
    PAGE_LAYOUT_DRAFT: 'Seite anordnen (Entwurf)',
};

function FeatureFlagPanel() {
    const access = useAccess();
    const { data: flags, setData, error: loadError } = useResource(getFeatureFlags, NO_ENTRIES);
    const { error, run } = useChange();

    const change = (flag, fields) => run(async () => {
        const saved = await updateFeatureFlag(flag.feature, { ...flag, ...fields });
        setData(flags.map((entry) => (entry.feature === saved.feature ? saved : entry)));
        access.reload();
    });

    return (
        <section className="admin-panel">
            <h2>Funktionen</h2>
            <p className="admin-panel__hint">Admins haben jede aktive Funktion. „Alle“ gibt sie jedem Benutzer, „Gruppe“ zusätzlich einer Rolle.</p>
            {(loadError || error) && <p className="admin-panel__error">{error ?? loadError.message}</p>}
            <table className="admin-table">
                <thead><tr><th>Funktion</th><th>Aktiv</th><th>Alle</th><th>Gruppe</th></tr></thead>
                <tbody>
                    {flags.map((flag) => (
                        <tr key={flag.feature}>
                            <td>{FEATURE_LABELS[flag.feature] ?? flag.feature}</td>
                            <td><input type="checkbox" checked={flag.active} aria-label={`${flag.feature} aktiv`}
                                       onChange={(event) => change(flag, { active: event.target.checked })} /></td>
                            <td><input type="checkbox" checked={flag.everyone} aria-label={`${flag.feature} für alle`}
                                       onChange={(event) => change(flag, { everyone: event.target.checked })} /></td>
                            <td>
                                <select value={flag.roleGroup ?? ONLY_ADMINS} aria-label={`${flag.feature} Gruppe`}
                                        onChange={(event) => change(flag, { roleGroup: event.target.value || null })}>
                                    <option value={ONLY_ADMINS}>nur Admins</option>
                                    {ROLES.filter((role) => role !== 'ADMIN').map((role) => <option key={role} value={role}>{role}</option>)}
                                </select>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}

function UserPanel() {
    const { data: users, setData, error: loadError } = useResource(getAdminUsers, NO_ENTRIES);
    const { error, run } = useChange();

    const [copyMessage, setCopyMessage] = useState('');
    const change = (user, fields) => run(async () => {
        const saved = await updateAdminUser(user.id, { ...user, ...fields });
        setData(users.map((entry) => (entry.id === saved.id ? saved : entry)));
    });
    const hasTemplate = users.some((user) => user.template);
    const copyTemplate = (user) => {
        if (!window.confirm(`Daten der Vorlage zum Konto „${user.username}“ hinzufügen? Gleichnamige Notizen und Einstellungen werden überschrieben.`)) return;
        setCopyMessage(`Vorlage wird in „${user.username}“ kopiert …`);
        run(async () => {
            const result = await copyTemplateTo(user.id);
            const skipped = result.skippedRows ? `, ${result.skippedRows} übersprungen` : '';
            setCopyMessage(`Vorlage in „${user.username}“ kopiert: ${result.rows} Einträge, ${result.images} Bilder${skipped}.`);
        }).then((done) => { if (!done) setCopyMessage(''); });
    };

    return (
        <section className="admin-panel">
            <h2>Benutzer</h2>
            <p className="admin-panel__hint">
                „Listen gesperrt“: Der Benutzer kann keine neuen Werte in die gemeinsamen Listen eintragen. „Vorlage“: Startdaten neuer
                Konten (TEMPLATE_USER). „Vorlage kopieren“ fügt diese Daten einem bestehenden Konto hinzu. „Nur Lesen“: Das Konto
                ändert nichts (Demo-Konto der Startseite, DEMO_USER).
            </p>
            {(loadError || error) && <p className="admin-panel__error">{error ?? loadError.message}</p>}
            {copyMessage && <p className="admin-panel__hint" role="status">{copyMessage}</p>}
            <table className="admin-table">
                <thead><tr><th>Benutzer</th><th>Rolle</th><th>Listen gesperrt</th><th>Nur Lesen</th>{hasTemplate && <th>Vorlage</th>}</tr></thead>
                <tbody>
                    {sortedByUsername(users).map((user) => (
                        <tr key={user.id} className={user.template ? 'admin-table__row--template' : undefined}>
                            <td>{user.username}{user.template && <span className="admin-badge">Vorlage</span>}</td>
                            <td>
                                <select value={user.role} aria-label={`Rolle von ${user.username}`}
                                        onChange={(event) => change(user, { role: event.target.value })}>
                                    {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
                                </select>
                            </td>
                            <td><input type="checkbox" checked={user.sharedListsBlocked} aria-label={`Listen von ${user.username} gesperrt`}
                                       onChange={(event) => change(user, { sharedListsBlocked: event.target.checked })} /></td>
                            <td><input type="checkbox" checked={user.readOnly} aria-label={`${user.username} nur lesen`}
                                       onChange={(event) => change(user, { readOnly: event.target.checked })} /></td>
                            {hasTemplate && (
                                <td>
                                    {!user.template && (
                                        <button type="button" onClick={() => copyTemplate(user)}>Vorlage kopieren</button>
                                    )}
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}

function SharedListPanel() {
    const [resource, setResource] = useState(SHARED_LISTS[0].resource);
    const [query, setQuery] = useState('');
    const [creator, setCreator] = useState(ALL_CREATORS);
    const [onlyHidden, setOnlyHidden] = useState(false);
    const [order, setOrder] = useState(ENTRY_ORDER.CREATOR);
    const load = useCallback(() => getSharedListAdminEntries(resource), [resource]);
    const { data: entries, setData, loading } = useResource(load, NO_ENTRIES);
    const { error, run } = useChange();
    const list = Array.isArray(entries) ? entries : NO_ENTRIES;
    const creators = creatorOptions(list);
    const shown = sortAdminEntries(filterAdminEntries(list, { query, creator, onlyHidden }), order);

    const chooseList = (next) => {
        setResource(next);
        setQuery('');
        setCreator(ALL_CREATORS);
    };
    const setHidden = (item, hidden) => run(async () => {
        await setSharedListEntryHidden(resource, item.entry.id, hidden);
        setData(list.map((other) => (other.entry.id === item.entry.id ? { ...other, hidden } : other)));
    });
    const remove = (item) => {
        if (!window.confirm(`„${entryText(item.entry)}“ endgültig löschen?`)) return;
        run(async () => {
            await deleteSharedListEntry(resource, item.entry.id);
            setData(list.filter((other) => other.entry.id !== item.entry.id));
        });
    };

    return (
        <section className="admin-panel">
            <h2>Gemeinsame Listen</h2>
            <p className="admin-panel__hint">
                „Ausblenden“ entfernt einen Eintrag für alle Benutzer ausser seinem Ersteller. NPCs, die ihn verwenden, behalten ihn.
                Den Ersteller kennt RealmQuill erst für Einträge ab dem 10.12.2026. „Löschen“ geht nur bei unbenutzten Einträgen.
            </p>
            <div className="admin-panel__row">
                <select value={resource} aria-label="Liste" onChange={(event) => chooseList(event.target.value)}>
                    {SHARED_LISTS.map((sharedList) => <option key={sharedList.resource} value={sharedList.resource}>{sharedList.label}</option>)}
                </select>
                <select value={creator} aria-label="Ersteller" onChange={(event) => setCreator(event.target.value)}>
                    <option value={ALL_CREATORS}>Alle Ersteller</option>
                    {creators.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <select value={order} aria-label="Sortierung" onChange={(event) => setOrder(event.target.value)}>
                    <option value={ENTRY_ORDER.CREATOR}>Nach Ersteller</option>
                    <option value={ENTRY_ORDER.TEXT}>Nach Eintrag</option>
                    <option value={ENTRY_ORDER.LIST}>Reihenfolge der Liste</option>
                </select>
                <input value={query} placeholder="Suchen" aria-label="Einträge suchen" onChange={(event) => setQuery(event.target.value)} />
                <label className="admin-panel__check">
                    <input type="checkbox" checked={onlyHidden} onChange={(event) => setOnlyHidden(event.target.checked)} />
                    Nur ausgeblendete
                </label>
                <small className="admin-panel__hint">{loading ? 'Lädt …' : `${shown.length} von ${list.length}`}</small>
            </div>
            {error && <p className="admin-panel__error">{error}</p>}
            <ul className="admin-entries">
                {shown.map((item) => (
                    <li key={item.entry.id} className={item.hidden ? 'admin-entries__hidden' : undefined}>
                        <span>
                            {entryText(item.entry)}
                            <small className="admin-panel__hint"> · {item.createdByName ?? 'unbekannt'}{item.hidden ? ' · ausgeblendet' : ''}</small>
                        </span>
                        <span className="admin-entries__actions">
                            <button type="button" onClick={() => setHidden(item, !item.hidden)}>{item.hidden ? 'Einblenden' : 'Ausblenden'}</button>
                            <button type="button" onClick={() => remove(item)} title="Löschen" aria-label={`${entryText(item.entry)} löschen`}>✕</button>
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function StatisticsPanel() {
    const { data: rows, error } = useResource(getUserStatistics, NO_ENTRIES);
    const [filter, setFilter] = useState(ONLY_TESTERS);
    const all = Array.isArray(rows) ? rows : NO_ENTRIES;
    const shown = sortedByUsername(filterStatistics(all, filter));
    const total = statisticsTotal(shown);

    return (
        <section className="admin-panel">
            <h2>Statistik der Tester</h2>
            <p className="admin-panel__hint">
                Anzahl der vorhandenen Einträge pro Benutzer (gelöschte zählen nicht). „davon generiert“ und „Listen-Einträge“ zählen erst ab dem 10.12.2026.
            </p>
            <div className="admin-panel__row">
                <select value={filter} aria-label="Benutzer" onChange={(event) => setFilter(event.target.value)}>
                    <option value={ONLY_TESTERS}>Nur Tester</option>
                    <option value={ALL_USERS}>Alle Benutzer</option>
                    {sortedByUsername(all).map((row) => <option key={row.userId} value={String(row.userId)}>{row.username}</option>)}
                </select>
            </div>
            {error && <p className="admin-panel__error">{error.message}</p>}
            <div className="admin-table__scroll">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Benutzer</th>
                            <th>Rolle</th>
                            {ACTIVITY_COLUMNS.map((column) => <th key={column.key}>{column.label}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((row) => (
                            <tr key={row.userId}>
                                <td>{row.username}</td>
                                <td>{row.role}</td>
                                {ACTIVITY_COLUMNS.map((column) => <td key={column.key}>{row.counts[column.key] ?? 0}</td>)}
                            </tr>
                        ))}
                    </tbody>
                    {shown.length > 1 && (
                        <tfoot>
                            <tr>
                                <th colSpan={2}>Summe</th>
                                {ACTIVITY_COLUMNS.map((column) => <th key={column.key}>{total[column.key]}</th>)}
                            </tr>
                        </tfoot>
                    )}
                </table>
            </div>
        </section>
    );
}

function UpdatePanel() {
    const { data: status, error } = useResource(getUpdateStatus, null);
    return (
        <section className="admin-panel">
            <h2>Update</h2>
            {error && <p className="admin-panel__error">{error.message}</p>}
            {status && (
                <>
                    <p>Laufende Version: <strong>{status.currentVersion}</strong></p>
                    {!status.sourceConfigured && <p className="admin-panel__hint">Keine Quelle für Releases eingerichtet. Die Prüfung ist für den Server vorbereitet.</p>}
                    {status.sourceConfigured && <p>Neueste Version: {status.latestVersion ?? 'unbekannt'}{status.updateAvailable ? ' (Update verfügbar)' : ''}</p>}
                    <p>Aktive Benutzer (letzte 15 Minuten): <strong>{status.activeUsers}</strong></p>
                    <p className="admin-panel__hint">
                        Automatisches Update auf dem Server: Timer worldquill-auto-update (deploy/README.md). Er prüft alle 10 Minuten
                        GitHub und aktualisiert, sobald niemand aktiv ist, spätestens nach der Wartezeit. Offene Seiten zeigen dann
                        «Neue Version» mit einem Knopf zum Neuladen.
                    </p>
                </>
            )}
        </section>
    );
}

/**
 * Admin tools: feature flags, roles and blocks of the users, login log, statistics of the testers, shared lists, shop
 * types with their job positions, update check.
 */
const SCROLLING = { overflowY: 'auto' };

/** Grid of the admin page like the other pages (layout of the page draft, see usePageDraft). */
export default function AdminPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);

    return (
        <div className="grid-stack admin-page" ref={gridRef}>
            <GridItem id="adminFeatureFlags" x="0" y="0" w="3" h="4" contentStyle={SCROLLING}><FeatureFlagPanel /></GridItem>
            <GridItem id="adminUpdate" x="6" y="0" w="2" h="4" contentStyle={SCROLLING}><UpdatePanel /></GridItem>
            <GridItem id="adminActiveUsers" x="0" y="4" w="3" h="5" contentStyle={SCROLLING}><ActiveUsersPanel /></GridItem>
            <GridItem id="adminLoginLog" x="8" y="0" w="4" h="4" contentStyle={SCROLLING}><LoginLogPanel /></GridItem>
            <GridItem id="adminUsers" x="3" y="0" w="3" h="4" contentStyle={SCROLLING}><UserPanel /></GridItem>
            <GridItem id="adminStatistics" x="3" y="4" w="9" h="5" contentStyle={SCROLLING}><StatisticsPanel /></GridItem>
            <GridItem id="adminSharedLists" x="0" y="9" w="12" h="8" contentStyle={SCROLLING}><SharedListPanel /></GridItem>
            <GridItem id="adminShopCatalog" x="0" y="17" w="12" h="16" contentStyle={SCROLLING}><ShopCatalogPanel /></GridItem>
        </div>
    );
}
