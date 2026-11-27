import { useNpcNavigation } from '@/slices/npc/usecase/useNpcNavigation.js';
import { useShopNpcs } from '../../usecase/useShopDetail.js';

/** Employees or customers of a shop; double click opens the NPC. */
export default function ShopNpcList({ shopId, kind, title, emptyText }) {
    const npcs = useShopNpcs(shopId, kind);
    const { openNpc } = useNpcNavigation();

    return (
        <div className="npc-list-container">
            <h3>{title}</h3>
            {npcs.length === 0 ? (
                <p>{emptyText}</p>
            ) : (
                <ul className="npc-list">
                    {npcs.map((npc) => (
                        <li key={npc.npcId} onDoubleClick={() => openNpc(npc.npcId)} style={{ cursor: 'pointer' }}>
                            <details>
                                <summary>{npc.firstname} {npc.lastname}</summary>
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
