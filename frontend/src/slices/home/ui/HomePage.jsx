import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import SelectList from '@/core/ui/select-list/SelectList.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import Flag from '@/slices/npc/ui/flag/Flag.jsx';
import NpcPicture from '@/slices/npc/ui/detail/NpcPicture.jsx';
import NpcSummaryCard from '@/slices/npc/ui/summary/NpcSummaryCard.jsx';
import NpcStatsRow from '@/slices/npc/ui/summary/NpcStatsRow.jsx';
import { useNpcNavigation } from '@/slices/npc/usecase/useNpcNavigation.js';
import ShopInventorySelect from '@/slices/shop/ui/ShopInventorySelect.jsx';
import PartyOverview from '@/slices/players/ui/PartyOverview.jsx';
import ActiveQuestPanel from '@/slices/quest/ui/ActiveQuestPanel.jsx';
import ReputationSliders from '@/slices/reputation/ui/ReputationSliders.jsx';
import ActiveQuestNotes from '@/slices/quest/ui/ActiveQuestNotes.jsx';
import { useActiveQuests } from '@/slices/quest/usecase/useActiveQuests.js';
import CityNameSelector from '@/slices/world/ui/CityNameSelector.jsx';
import LocationMap from '@/slices/world/ui/LocationMap.jsx';
import LocationSelectorModal from '@/slices/world/ui/LocationSelectorModal.jsx';
import CombatBoard from '@/slices/combat/ui/CombatBoard.jsx';
import { NPC_VIEW_MODE, useHomeSelection } from '../usecase/useHomeSelection.js';
import { HOME_MODE, useHomeMode } from '../usecase/useHomeMode.js';
import './Home.css';

// The home page uses a fine 100-column grid without static mode.
const HOME_GRID_OPTIONS = { column: 100, cellHeight: 100, margin: 4, disableResize: true, disableDrag: true };
const FLAG_SIZE = 80;

function SelectedShopItem({ shopItem, onDecrement }) {
    if (!shopItem) return <span style={{ color: 'var(--rq-text-muted-color)' }}>Kein Item ausgewählt</span>;

    return (
        <>
            <strong>{shopItem.item.name}</strong>
            <div style={{ flex: 1, overflowY: 'auto', fontSize: '0.9rem' }}>
                {shopItem.item.description ?? 'Keine Beschreibung vorhanden.'}
            </div>
            <button type="button" onClick={() => onDecrement(shopItem)}>−1 Menge</button>
        </>
    );
}

/** Role play mode: location, shops, NPCs, quests and party. */
function RoleplayBoard() {
    const gridRef = useRef(null);
    useGridStack(gridRef, HOME_GRID_OPTIONS);
    const navigate = useNavigate();
    const { openNpc } = useNpcNavigation();
    const [locationModalOpen, setLocationModalOpen] = useState(false);
    const home = useHomeSelection();
    const activeQuests = useActiveQuests();

    const openShop = (shop) => {
        home.selectShop(shop.id);
        navigate(`/shops/${shop.id}`);
    };

    return (
        <div className="grid-stack" ref={gridRef}>
            <LocationSelectorModal open={locationModalOpen} setOpen={setLocationModalOpen} onSelectLocation={home.selectLocation} />

            <GridItem x="80" y="10" w="20" h="4">
                <NpcPicture npc={home.npc} />
            </GridItem>

            <GridItem x="60" y="10" w="20" h="7">
                <NpcSummaryCard npc={home.npc} media={<Flag symbol={home.npc?.symbol} size={FLAG_SIZE} />} />
            </GridItem>

            <GridItem x="80" y="0" w="40" h="1">
                <NpcStatsRow npc={home.npc} />
            </GridItem>

            <GridItem x="80" y="50" w="20" h="3">
                <PartyOverview />
            </GridItem>

            <GridItem x="35" y="40" w="25" h="2">
                <button style={{ width: '100%' }} type="button" onClick={home.toggleViewMode}>
                    {home.viewMode === NPC_VIEW_MODE.EMPLOYEE ? 'Mitarbeiter' : 'Kunden'}
                </button>
                <br />
                <div className="flex-1 overflow-y-auto" style={{ width: '100%', minWidth: 250 }}>
                    <SelectList
                        items={home.visibleNpcs}
                        activeId={home.npc ? home.npc.npcId : null}
                        onSelect={home.selectNpc}
                        onDoubleClick={(npc) => openNpc(npc.npcId)}
                        getId={(npc) => npc.npcId}
                        getLabel={(npc) => (
                            <span>
                                {npc.firstname} {npc.lastname}
                                <br />
                                <small>{npc.shopRelation}</small>
                            </span>
                        )}
                    />
                </div>
            </GridItem>

            <GridItem x="25" y="40" w="10" h="4">
                <SelectList
                    items={home.shopsOfType}
                    activeId={home.selectedShop ? home.selectedShop.id : null}
                    onSelect={(shop) => home.selectShop(shop.id)}
                    onDoubleClick={openShop}
                    getId={(shop) => shop.id}
                    getLabel={(shop) => shop.name}
                />
            </GridItem>

            <GridItem x="15" y="40" w="10" h="4">
                <SelectList
                    items={home.shopTypes}
                    activeId={home.shopType ? home.shopType.id : null}
                    onSelect={home.selectShopType}
                    getId={(type) => type.id}
                    getLabel={(type) => type.name}
                />
            </GridItem>

            <GridItem x="35" y="70" w="25" h="2"
                contentStyle={{ display: 'flex', flexDirection: 'column', padding: '0.75rem', gap: '0.5rem' }}>
                <SelectedShopItem shopItem={home.selectedShopItem} onDecrement={home.decrementShopItem} />
            </GridItem>

            <GridItem x="35" y="42" w="25" h="2" contentStyle={{ display: 'flex', alignItems: 'left', boxSizing: 'border-box' }}>
                <div style={{ flex: 1, overflowY: 'auto', width: '100%', minWidth: 250 }}>
                    <ShopInventorySelect
                        shopId={home.selectedShop?.id}
                        refreshKey={home.shopItemsVersion}
                        onSelectItem={home.selectShopItem}
                    />
                </div>
            </GridItem>

            <GridItem x="35" y="80" w="25" h="2">
                <LocationMap selectedLocation={home.location} />
            </GridItem>

            <GridItem x="15" y="80" w="20" h="4">
                <ActiveQuestNotes quest={activeQuests.activeQuest} onSaved={activeQuests.keepSavedNotes} />
            </GridItem>

            <GridItem x="0" y="100" w="15" h="4">
                <ActiveQuestPanel
                    quests={activeQuests.quests}
                    activeQuest={activeQuests.activeQuest}
                    onSelectQuest={activeQuests.selectQuest}
                />
            </GridItem>

            <GridItem x="0" y="0" w="15" h="1">
                <CityNameSelector selectedLocation={home.location} onOpen={() => setLocationModalOpen(true)} />
            </GridItem>

            <GridItem x="0" y="1" w="15" h="3">
                <ReputationSliders />
            </GridItem>
        </div>
    );
}

const MODES = [
    { mode: HOME_MODE.ROLEPLAY, label: 'Rollenspiel' },
    { mode: HOME_MODE.COMBAT, label: 'Kampf' },
];

/** Home page with the switch between role play and combat mode. */
export default function HomePage() {
    const [mode, setMode] = useHomeMode();

    return (
        <main style={{ padding: '1rem' }}>
            <div className="home-mode-switch" role="group" aria-label="Modus der Startseite">
                {MODES.map((entry) => (
                    <button key={entry.mode} type="button" aria-pressed={mode === entry.mode} onClick={() => setMode(entry.mode)}>
                        {entry.label}
                    </button>
                ))}
            </div>
            {mode === HOME_MODE.COMBAT ? <CombatBoard /> : <RoleplayBoard />}
        </main>
    );
}
