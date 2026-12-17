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
import NpcHomeForm from './NpcHomeForm.jsx';
import NpcBasicsForm from './NpcBasicsForm.jsx';
import EditableField from './EditableField.jsx';
import NpcFamilyTree from './NpcFamilyTree.jsx';
import NpcDayRoutine from './NpcDayRoutine.jsx';
import NpcQuests from './NpcQuests.jsx';
import './NpcDetailPage.css';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';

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
                <GridItem title="Identität" x="0" y="0" w="2" h="4">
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
                    ) : (editor.loading ? <Skeleton lines={8} label="NPC wird geladen …" /> : <p>NPC nicht gefunden</p>)}
                </GridItem>

                <GridItem title="Persönlichkeit" x="2" y="3" w="3" h="4">
                    {npc && <FieldCard title="Persönlichkeit" attributes={FIELD_GROUPS.personality} editor={editor} lists={lists} />}
                </GridItem>

                <GridItem title="Bild" x="9" y="0" w="3" h="4" contentStyle={CENTERED}>
                    <NpcPicture npc={npc} />
                </GridItem>

                <GridItem title="Ort und Arbeitsplatz" x="0" y="4" w="2" h="3" contentStyle={{ overflow: 'auto' }}>
                    <NpcPlaceForm editor={editor} lists={lists} />
                    <NpcHomeForm editor={editor} lists={lists} />
                </GridItem>

                <GridItem title="Kampfwerte" x="5" y="3" w="4" h="4">
                    <NpcStatsEditor editor={editor} lists={lists} />
                </GridItem>

                <GridItem title="Optik" x="0" y="7" w="2" h="4">
                    {npc && <FieldCard title="Optik" attributes={optics} editor={editor} lists={lists} />}
                </GridItem>

                <GridItem title="Stammbaum" x="0" y="11" w="12" h="3" contentStyle={{ overflow: 'auto' }}>
                    {npc && <NpcFamilyTree npcId={npcId} npc={npc} />}
                </GridItem>

                <GridItem title="Tagesablauf" x="2" y="0" w="7" h="3" contentStyle={{ overflow: 'auto' }}>
                    {npc && <NpcDayRoutine npc={npc} locations={lists.locations ?? []} shops={lists.shops ?? []} />}
                </GridItem>

                <GridItem title="Quests" x="2" y="7" w="7" h="4" contentStyle={{ overflow: 'auto' }}>
                    {npc && <NpcQuests npcId={npcId} />}
                </GridItem>

                <GridItem title="Notizen" x="9" y="4" w="3" h="7" contentStyle={CENTERED}>
                    {npc ? <NpcNotes npc={npc} className="notes-detail" /> : <p>Lade Notizen...</p>}
                </GridItem>
            </div>
        </>
    );
}
