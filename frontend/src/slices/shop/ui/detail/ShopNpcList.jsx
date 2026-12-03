import { useState } from 'react';
import { useNpcNavigation } from '@/slices/npc/usecase/useNpcNavigation.js';
import { useShopNpcs } from '../../usecase/useShopDetail.js';
import { useShopNpcAssignment } from '../../usecase/useShopNpcAssignment.js';
import ShopNpcAssign from './ShopNpcAssign.jsx';

/** Employees or customers of a shop; double click opens the NPC. "+" assigns an NPC, "✕" removes it from the shop. */
export default function ShopNpcList({ shopId, kind, title, emptyText }) {
    const { npcs, reload } = useShopNpcs(shopId, kind);
    const assignment = useShopNpcAssignment(shopId, kind, reload);
    const { openNpc } = useNpcNavigation();
    const [assignOpen, setAssignOpen] = useState(false);

    return (
        <div className="npc-list-container">
            <div className="shop-npc-list__header">
                <h3>{title}</h3>
                <button type="button" aria-expanded={assignOpen} title={assignOpen ? 'Schliessen' : 'NPC zuordnen oder neu anlegen'}
                        onClick={() => setAssignOpen((open) => !open)}>
                    {assignOpen ? '−' : '+'}
                </button>
            </div>
            {assignOpen && <ShopNpcAssign shopId={shopId} kind={kind} assignment={assignment} assignedIds={npcs.map((npc) => npc.npcId)} />}
            {npcs.length === 0 ? (
                <p>{emptyText}</p>
            ) : (
                <ul className="npc-list">
                    {npcs.map((npc) => (
                        <li key={npc.npcId} onDoubleClick={() => openNpc(npc.npcId)} style={{ cursor: 'pointer' }}>
                            <details>
                                <summary>
                                    {npc.firstname} {npc.lastname}
                                    <button type="button" className="shop-npc-list__remove" aria-label={`${npc.firstname} ${npc.lastname} aus dem Shop entfernen`}
                                            title="Aus dem Shop entfernen (der NPC bleibt bestehen)"
                                            onClick={(event) => { event.preventDefault(); assignment.remove(npc.npcId); }}>✕</button>
                                </summary>
                                <p>Geschlecht: {npc.gender}</p>
                                <p>Volk: {npc.race}</p>
                                <p>Alter: {npc.age}</p>
                                <p>Position: {npc.shopRelation}</p>
                            </details>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
