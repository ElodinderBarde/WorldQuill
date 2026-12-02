import { useRef } from 'react';
import { useParams } from 'react-router-dom';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { useNpcEditor } from '../../usecase/useNpcEditor.js';
import { useNpcEditLookups } from '../../usecase/useNpcEditLookups.js';
import { FIELD_GROUPS } from '../../adapter/npcEditFields.js';
import { hasBeardstyle } from '../../adapter/npcViewConverter.js';
import NpcNotes from '../NpcNotes.jsx';
import NpcPicture from './NpcPicture.jsx';
import NpcStatsEditor from './NpcStatsEditor.jsx';
import NpcPlaceForm from './NpcPlaceForm.jsx';
import NpcBasicsForm from './NpcBasicsForm.jsx';
import EditableField from './EditableField.jsx';
import NpcFamilyTree from './NpcFamilyTree.jsx';
import './NpcDetailPage.css';

const CENTERED = { display: 'flex', alignItems: 'center', justifyContent: 'center' };

function FieldCard({ title, attributes, editor, lists }) {
    return (
        <section className="npc-card">
            <h3>{title}</h3>
            <div className="npc-fields">
                {attributes.map((attribute) => (
                    <EditableField key={attribute} attribute={attribute} editor={editor} lists={lists} />
                ))}
            </div>
        </section>
    );
}

/** NPC page: every value can be changed on its own (✎ or click on the value). */
export default function NpcDetailPage() {
    const { npcId } = useParams();
    const editor = useNpcEditor(npcId);
    const lists = useNpcEditLookups();
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const { npc } = editor;
    // Same rule as the old view: a beard style only for male NPCs.
    const optics = FIELD_GROUPS.optics.filter((attribute) => attribute !== 'BEARDSTYLE' || hasBeardstyle(npc));

    return (
        <>
            {editor.status.message && <p className="npc-edit__error npc-edit__banner" role="alert">{editor.status.message}</p>}
            <div ref={gridRef} className="grid-stack" style={{ minHeight: '800px' }}>
                <GridItem x="0" y="0" w="3" h="5">
                    {npc ? (
                        <section className="npc-card">
                            <h2 className="npc-card__title rq-entity-name">{npc.firstname} {npc.lastname}</h2>
                            <div className="npc-fields">
                                {FIELD_GROUPS.identity.map((attribute) => (
                                    <EditableField key={attribute} attribute={attribute} editor={editor} lists={lists} />
                                ))}
                            </div>
                            <NpcBasicsForm editor={editor} lists={lists} />
                        </section>
                    ) : <p>{editor.loading ? 'NPC wird geladen …' : 'NPC nicht gefunden'}</p>}
                </GridItem>

                <GridItem x="3" y="0" w="6" h="4">
                    {npc && <FieldCard title="Persönlichkeit" attributes={FIELD_GROUPS.personality} editor={editor} lists={lists} />}
                </GridItem>

                <GridItem x="9" y="0" w="3" h="5" contentStyle={CENTERED}>
                    <NpcPicture npc={npc} />
                </GridItem>

                <GridItem x="0" y="5" w="3" h="2">
                    <NpcPlaceForm editor={editor} lists={lists} />
                </GridItem>

                <GridItem x="3" y="4" w="6" h="4">
                    <NpcStatsEditor editor={editor} lists={lists} />
                </GridItem>

                <GridItem x="0" y="7" w="3" h="4">
                    {npc && <FieldCard title="Optik" attributes={optics} editor={editor} lists={lists} />}
                </GridItem>

                <GridItem x="3" y="8" w="6" h="3" contentStyle={{ overflow: 'auto' }}>
                    {npc && <NpcFamilyTree npcId={npcId} npc={npc} />}
                </GridItem>

                <GridItem x="9" y="5" w="3" h="6" contentStyle={CENTERED}>
                    {npc ? <NpcNotes npc={npc} className="notes-detail" /> : <p>Lade Notizen...</p>}
                </GridItem>
            </div>
        </>
    );
}
