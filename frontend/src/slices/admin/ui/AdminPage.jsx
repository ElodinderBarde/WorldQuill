import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import {
    deleteSharedListEntry, getAdminUsers, getFeatureFlags, getSharedListEntries, getUpdateStatus,
    updateAdminUser, updateFeatureFlag,
} from '../framework/api/adminGateway.js';
import { ROLES, useAccess } from '../usecase/access.js';
import { SHARED_LISTS, entryText, filterEntries } from '../usecase/sharedLists.js';
import './Admin.css';

const NO_ENTRIES = [];
const ONLY_ADMINS = '';

const FEATURE_LABELS = {
    ITEM_BOARD: 'Itemboard',
    MONSTER_BOARD: 'Monster',
    PAGE_LAYOUT_DRAFT: 'Seite anordnen (Entwurf)',
};

/** Runs a change and shows its error; returns true on success. */
function useChange() {
    const [error, setError] = useState(null);
    const run = async (change) => {
        try {
            await change();
            setError(null);
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        }
    };
    return { error, run };
}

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

    const change = (user, fields) => run(async () => {
        const saved = await updateAdminUser(user.id, { ...user, ...fields });
        setData(users.map((entry) => (entry.id === saved.id ? saved : entry)));
    });

    return (
        <section className="admin-panel">
            <h2>Benutzer</h2>
            <p className="admin-panel__hint">„Listen gesperrt“: Der Benutzer kann keine neuen Werte in die gemeinsamen Listen eintragen.</p>
            {(loadError || error) && <p className="admin-panel__error">{error ?? loadError.message}</p>}
            <table className="admin-table">
                <thead><tr><th>Benutzer</th><th>Rolle</th><th>Listen gesperrt</th></tr></thead>
                <tbody>
                    {users.map((user) => (
                        <tr key={user.id}>
                            <td>{user.username}</td>
                            <td>
                                <select value={user.role} aria-label={`Rolle von ${user.username}`}
                                        onChange={(event) => change(user, { role: event.target.value })}>
                                    {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
                                </select>
                            </td>
                            <td><input type="checkbox" checked={user.sharedListsBlocked} aria-label={`Listen von ${user.username} gesperrt`}
                                       onChange={(event) => change(user, { sharedListsBlocked: event.target.checked })} /></td>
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
    const load = useCallback(() => getSharedListEntries(resource), [resource]);
    const { data: entries, setData, loading } = useResource(load, NO_ENTRIES);
    const { error, run } = useChange();
    const list = Array.isArray(entries) ? entries : NO_ENTRIES;
    const shown = filterEntries(list, query);

    const remove = (entry) => {
        if (!window.confirm(`„${entryText(entry)}“ aus der Liste entfernen?`)) return;
        run(async () => {
            await deleteSharedListEntry(resource, entry.id);
            setData(list.filter((other) => other.id !== entry.id));
        });
    };

    return (
        <section className="admin-panel admin-panel--wide">
            <h2>Gemeinsame Listen</h2>
            <p className="admin-panel__hint">Unpassende Einträge entfernen. Ein Eintrag, den ein NPC oder Charakter noch verwendet, bleibt.</p>
            <div className="admin-panel__row">
                <select value={resource} aria-label="Liste" onChange={(event) => { setResource(event.target.value); setQuery(''); }}>
                    {SHARED_LISTS.map((sharedList) => <option key={sharedList.resource} value={sharedList.resource}>{sharedList.label}</option>)}
                </select>
                <input value={query} placeholder="Suchen" aria-label="Einträge suchen" onChange={(event) => setQuery(event.target.value)} />
                <small className="admin-panel__hint">{loading ? 'Lädt …' : `${shown.length} von ${list.length}`}</small>
            </div>
            {error && <p className="admin-panel__error">{error}</p>}
            <ul className="admin-entries">
                {shown.map((entry) => (
                    <li key={entry.id}>
                        <span>{entryText(entry)}</span>
                        <button type="button" onClick={() => remove(entry)} title="Entfernen" aria-label={`${entryText(entry)} entfernen`}>✕</button>
                    </li>
                ))}
            </ul>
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
                </>
            )}
        </section>
    );
}

/** Admin tools: feature flags, roles and blocks of the users, shared lists, update check. */
export default function AdminPage() {
    return (
        <div className="admin-page">
            <FeatureFlagPanel />
            <UserPanel />
            <UpdatePanel />
            <SharedListPanel />
        </div>
    );
}
