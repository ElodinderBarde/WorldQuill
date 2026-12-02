import { useMemo } from 'react';
import FamilyTreeDiagram from '@/slices/generator/ui/FamilyTreeDiagram.jsx';
import { SOURCE_NODE_KEY } from '@/slices/generator/usecase/familyTreeLayout.js';
import { toTreeSource } from '../../adapter/familyTreeConverter.js';
import { useNpcFamilyTree } from '../../usecase/useNpcFamilyTree.js';
import { useNpcNavigation } from '../../usecase/useNpcNavigation.js';
import RelativeForm from '../relatives/RelativeForm.jsx';
import RelativeList from '../relatives/RelativeList.jsx';

/** Family tree of the NPC. A click on a relative opens the page of that NPC. Relatives can be added and removed. */
export default function NpcFamilyTree({ npcId, npc }) {
    const familyTree = useNpcFamilyTree(npcId);
    const { relatives, entries, loading, error, busy, changeError } = familyTree;
    const { openNpc } = useNpcNavigation();
    const source = useMemo(() => toTreeSource(npc), [npc]);

    const openRelative = (key) => {
        if (key !== SOURCE_NODE_KEY) openNpc(key);
    };

    return (
        <section className="npc-card npc-family-tree">
            <h3>Stammbaum</h3>
            {error && <p className="npc-edit__error">Der Stammbaum konnte nicht geladen werden.</p>}
            {!error && !loading && relatives.length === 0 && (
                <p className="rq-hint">Keine Verwandten. Der Generator erstellt Familien (Option „Hat Familie“), oder du trägst sie hier ein.</p>
            )}
            {relatives.length > 0 && <FamilyTreeDiagram source={source} relatives={relatives} onSelectNode={openRelative} />}
            <details className="npc-family-tree__edit">
                <summary>Verwandtschaft bearbeiten</summary>
                <RelativeForm excludedNpcId={npcId} onAdd={familyTree.addRelative} busy={busy} />
                {changeError && <p className="npc-edit__error">Die Verwandtschaft konnte nicht gespeichert werden.</p>}
                {/* changeError shows a failed removal; the rejection needs no further handling here. */}
                <RelativeList relatives={entries} onRemove={(relativeId) => familyTree.removeRelative(relativeId).catch(() => {})}
                              busy={busy} />
            </details>
        </section>
    );
}
