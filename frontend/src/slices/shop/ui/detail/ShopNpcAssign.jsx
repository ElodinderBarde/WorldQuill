import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNpcSearch } from '@/slices/npc/usecase/useNpcSearch.js';
import { createNpcPath } from '@/slices/npc/usecase/npcCreatePrefill.js';
import { SHOP_NPC_KIND, useShopDetail } from '../../usecase/useShopDetail.js';
import { createRoleFor } from '../../usecase/shopNpcAssignment.js';
import OwnPositionQuickAdd from '../OwnPositionQuickAdd.jsx';

/**
 * Finds an existing NPC and assigns it with a role, or opens the NPC create page with this shop prefilled.
 * An NPC has one workplace: assigning it here moves it from its old shop.
 */
export default function ShopNpcAssign({ shopId, kind, assignment, assignedIds }) {
    const { shop } = useShopDetail(shopId);
    const [searchText, setSearchText] = useState('');
    const [roleId, setRoleId] = useState('');
    const { results } = useNpcSearch(searchText);
    const candidates = results.filter((choice) => !assignedIds.includes(choice.npcId));
    const selectNewPosition = (position) => {
        assignment.addPosition(position);
        setRoleId(String(position.id));
    };

    return (
        <div className="shop-npc-assign">
            <select value={roleId} aria-label="Rolle" onChange={(event) => setRoleId(event.target.value)}>
                <option value="">Rolle wählen</option>
                {assignment.roles.map((role) => <option key={role.id} value={role.id}>{role.label}</option>)}
            </select>
            {kind === SHOP_NPC_KIND.EMPLOYEES && (
                <OwnPositionQuickAdd positions={assignment.positions} onCreated={selectNewPosition} />
            )}
            <input type="search" value={searchText} placeholder="NPC suchen" aria-label="NPC suchen"
                   onChange={(event) => setSearchText(event.target.value)} />
            {candidates.length > 0 && (
                <ul className="shop-npc-assign__results">
                    {candidates.map((choice) => (
                        <li key={choice.npcId}>
                            <button type="button" disabled={!roleId} title={roleId ? 'Zuordnen' : 'Zuerst eine Rolle wählen'}
                                    onClick={() => { assignment.assign(choice.npcId, roleId); setSearchText(''); }}>
                                + {choice.name}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {assignment.message && <p className="shop-npc-assign__error">{assignment.message}</p>}
            {shop && (
                <Link to={createNpcPath({ locationId: shop.locationId, shopTypeId: shop.shopTypeId, shopId: shop.id, role: createRoleFor(kind) })}>
                    Neuer NPC …
                </Link>
            )}
        </div>
    );
}
