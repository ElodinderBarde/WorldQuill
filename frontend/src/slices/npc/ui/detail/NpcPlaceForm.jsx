import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toLocationDisplayName } from '@/slices/world/adapter/locationConverter.js';
import { ROLE_KIND, placeDraftOf, placeSummary, shopChoices } from '../../adapter/npcEditFields.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';
import OwnPositionQuickAdd from '@/slices/shop/ui/OwnPositionQuickAdd.jsx';
import { positionLabel } from '@/slices/shop/usecase/shopPositions.js';
import { useAddedPositions } from '@/slices/shop/usecase/useAddedPositions.js';

const toId = (value) => (value === '' ? null : Number(value));

/**
 * Place (where the NPC lives or stays) and workplace (shop with role as employee or customer).
 * Shown as text; "Ändern" opens the form.
 */
export default function NpcPlaceForm({ editor, lists }) {
    const { npc, status } = editor;
    const [draft, setDraft] = useState(null);
    const [onlyHere, setOnlyHere] = useState(true);
    const employeeRoles = useAddedPositions(lists.employeeRoles);

    if (!npc) return null;

    if (!draft) {
        return (
            <section className="npc-card npc-place">
                <div className="npc-card__head">
                    <h3>Ort und Arbeitsplatz</h3>
                    <button type="button" onClick={() => setDraft(placeDraftOf(npc))}>Ändern</button>
                </div>
                <p>{placeSummary(npc)}</p>
                {npc.shopId != null && <p><Link to={`/shops/${npc.shopId}`}>Zum Shop {npc.shopName}</Link></p>}
            </section>
        );
    }

    const change = (fields) => setDraft((current) => ({ ...current, ...fields }));
    const roles = draft.roleKind === ROLE_KIND.CUSTOMER ? lists.customerRoles : employeeRoles.positions;
    const selectNewEmployeeRole = (position) => {
        employeeRoles.add(position);
        change({ roleId: position.id });
    };
    const shops = shopChoices(lists.shops, draft, onlyHere);
    const save = async (event) => {
        event.preventDefault();
        if (await editor.savePlace(draft)) setDraft(null);
    };

    return (
        <form className="npc-card npc-place npc-place--editing" onSubmit={save}>
            <h3>Ort und Arbeitsplatz</h3>
            <label>Aufenthaltsort (wohnt / hält sich auf in)
                <select value={draft.locationId ?? ''} onChange={(event) => change({ locationId: toId(event.target.value) })}>
                    <option value="">— ohne Ort —</option>
                    {sortedByLabel(lists.locations, toLocationDisplayName).map((location) => (
                        <option key={location.locationId} value={location.locationId}>{toLocationDisplayName(location)}</option>
                    ))}
                </select>
            </label>
            <fieldset>
                <legend>Arbeitsplatz / Shop</legend>
                <label className="npc-place__inline">
                    <input type="checkbox" checked={onlyHere} onChange={(event) => setOnlyHere(event.target.checked)} />
                    nur Shops am Aufenthaltsort
                </label>
                <select value={draft.shopId ?? ''} aria-label="Shop" onChange={(event) => change({ shopId: toId(event.target.value) })}>
                    <option value="">— kein Shop —</option>
                    {sortedByLabel(shops, (shop) => shop.name).map((shop) => (
                        <option key={shop.id} value={shop.id}>{shop.name}{shop.locationName ? ` · ${shop.locationName}` : ''}</option>
                    ))}
                </select>
                <div className="npc-place__roles" role="radiogroup" aria-label="Rolle im Shop">
                    {[[ROLE_KIND.NONE, 'keine Rolle'], [ROLE_KIND.EMPLOYEE, 'Mitarbeiter'], [ROLE_KIND.CUSTOMER, 'Kunde']].map(([kind, label]) => (
                        <label key={kind} className="npc-place__inline">
                            <input type="radio" name="roleKind" checked={draft.roleKind === kind}
                                   onChange={() => change({ roleKind: kind, roleId: null })} />
                            {label}
                        </label>
                    ))}
                </div>
                {draft.roleKind !== ROLE_KIND.NONE && (
                    <select value={draft.roleId ?? ''} aria-label="Position"
                            onChange={(event) => change({ roleId: toId(event.target.value) })}>
                        <option value="">— Position wählen —</option>
                        {sortedByLabel(roles, (role) => role.position).map((role) => <option key={role.id} value={role.id}>{positionLabel(role)}</option>)}
                    </select>
                )}
                {draft.roleKind === ROLE_KIND.EMPLOYEE && (
                    <OwnPositionQuickAdd positions={employeeRoles.positions} onCreated={selectNewEmployeeRole} />
                )}
            </fieldset>
            <div className="npc-field__actions">
                <button type="submit" disabled={status.busy}>Speichern</button>
                <button type="button" onClick={() => setDraft(null)}>Abbrechen</button>
            </div>
        </form>
    );
}
