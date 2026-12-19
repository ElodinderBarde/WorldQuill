import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import SelectList from '@/core/ui/select-list/SelectList.jsx';
import { PANEL_MARGIN, singleColumnOnNarrowScreens, useGridStack } from '@/core/ui/layout/useGridStack.js';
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
import FoundryPlayerViewButton from '@/slices/foundry/comproot/FoundryPlayerViewButton.jsx';
import LocationSelectorModal from '@/slices/world/ui/LocationSelectorModal.jsx';
import { useRecentLocations } from '@/slices/world/usecase/useRecentLocations.js';
import CombatBoard from '@/slices/combat/ui/CombatBoard.jsx';
import { NPC_VIEW_MODE, useHomeSelection } from '../usecase/useHomeSelection.js';
import { HOME_MODE, useHomeMode } from '../usecase/useHomeMode.js';
import { LAYOUT_PAGE } from '@/slices/layout/framework/api/layoutGateway.js';
import { useGridLayout } from '@/slices/layout/usecase/useGridLayout.js';
import { clearArrangeRequest, useArrangeRequest } from '@/slices/layout/usecase/arrangeRequest.js';
import GridLayoutToolbar from '@/slices/layout/ui/GridLayoutToolbar.jsx';

const HOME_COLUMNS = 100;

// The home page uses a fine 100-column grid without static mode, so the user can arrange it ("Anordnen").
const HOME_GRID_OPTIONS = {
    column: HOME_COLUMNS, cellHeight: 100, margin: PANEL_MARGIN, disableResize: true, disableDrag: true, columnOpts: singleColumnOnNarrowScreens(HOME_COLUMNS),
};
// Default layout (grid units). The user can arrange the panels; the layout is stored per user (slice layout).
const HOME_LAYOUT = [
    { id: 'npcPicture', x: 80, y: 1, w: 20, h: 7, label: 'NPC-Bild' },
    { id: 'npcSummary', x: 60, y: 1, w: 20, h: 10, label: 'NPC-Steckbrief' },
    { id: 'npcStats', x: 60, y: 0, w: 40, h: 1, label: 'NPC-Werte' },
    { id: 'partyOverview', x: 80, y: 8, w: 20, h: 3, label: 'Party' },
    { id: 'shopNpcs', x: 35, y: 0, w: 25, h: 2, label: 'NPCs im Shop' },
    { id: 'shops', x: 25, y: 0, w: 10, h: 4, label: 'Shops' },
    { id: 'shopTypes', x: 15, y: 0, w: 10, h: 4, label: 'Shop-Typen' },
    { id: 'shopItem', x: 35, y: 4, w: 25, h: 2, label: 'Gewähltes Item' },
    { id: 'shopInventory', x: 35, y: 2, w: 25, h: 2, label: 'Sortiment' },
    { id: 'locationMap', x: 35, y: 6, w: 25, h: 5, label: 'Karte' },
    { id: 'activeQuestNotes', x: 15, y: 4, w: 20, h: 7, label: 'Questnotizen' },
    { id: 'activeQuests', x: 0, y: 4, w: 15, h: 7, label: 'Aktive Quests' },
    { id: 'citySelector', x: 0, y: 0, w: 15, h: 1, label: 'Ortswahl' },
    { id: 'reputation', x: 0, y: 1, w: 15, h: 3, label: 'Ruf' },
];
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

/** Grid of the role play mode; at(id) gives the position of a panel. */
function RoleplayGrid({ gridRef, at }) {
    useGridStack(gridRef, HOME_GRID_OPTIONS);
    const navigate = useNavigate();
    const { openNpc } = useNpcNavigation();
    const [locationModalOpen, setLocationModalOpen] = useState(false);
    const home = useHomeSelection();
    const activeQuests = useActiveQuests();
    const recentLocations = useRecentLocations();

    // The previous location goes into the quick choice too, so a switch back takes one click.
    const chooseLocation = (location) => {
        recentLocations.remember(home.location);
        recentLocations.remember(location);
        home.selectLocation(location);
    };

    const openShop = (shop) => {
        home.selectShop(shop.id);
        navigate(`/shops/${shop.id}`);
    };

    return (
        <div className="grid-stack" ref={gridRef}>
            <LocationSelectorModal open={locationModalOpen} setOpen={setLocationModalOpen} selectedLocation={home.location}
                recentLocations={recentLocations.recent} onSelectLocation={chooseLocation} />

            <GridItem {...at('npcPicture')}>
                <NpcPicture npc={home.npc} />
            </GridItem>

            <GridItem {...at('npcSummary')}>
                <NpcSummaryCard npc={home.npc} media={(
                    <>
                        <Flag symbol={home.npc?.symbol} size={FLAG_SIZE} />
                        {home.npc?.npcId != null && (
                            <label className="home-npc-met" title="Die Gruppe hat diesen NPC getroffen (Dashboard: NPCs getroffen)">
                                <input type="checkbox" checked={Boolean(home.npc.met)} onChange={(event) => home.markNpcMet(event.target.checked)} />
                                Getroffen
                            </label>
                        )}
                    </>
                )} />
            </GridItem>

            <GridItem {...at('npcStats')}>
                <NpcStatsRow npc={home.npc} />
            </GridItem>

            <GridItem {...at('partyOverview')}>
                <PartyOverview />
            </GridItem>

            <GridItem {...at('shopNpcs')}>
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

            <GridItem {...at('shops')}>
                <SelectList
                    items={home.shopsOfType}
                    activeId={home.selectedShop ? home.selectedShop.id : null}
                    onSelect={(shop) => home.selectShop(shop.id)}
                    onDoubleClick={openShop}
                    getId={(shop) => shop.id}
                    getLabel={(shop) => shop.name}
                />
            </GridItem>

            <GridItem {...at('shopTypes')}>
                <SelectList
                    items={home.shopTypes}
                    activeId={home.shopType ? home.shopType.id : null}
                    onSelect={home.selectShopType}
                    getId={(type) => type.id}
                    getLabel={(type) => type.name}
                />
            </GridItem>

            <GridItem {...at('shopItem')}
                contentStyle={{ display: 'flex', flexDirection: 'column', padding: '0.75rem', gap: '0.5rem' }}>
                <SelectedShopItem shopItem={home.selectedShopItem} onDecrement={home.decrementShopItem} />
            </GridItem>

            <GridItem {...at('shopInventory')} contentStyle={{ display: 'flex', alignItems: 'left', boxSizing: 'border-box' }}>
                <div style={{ flex: 1, overflowY: 'auto', width: '100%', minWidth: 250 }}>
                    <ShopInventorySelect
                        shopId={home.selectedShop?.id}
                        refreshKey={home.shopItemsVersion}
                        onSelectItem={home.selectShopItem}
                    />
                </div>
            </GridItem>

            <GridItem {...at('locationMap')}>
                <LocationMap selectedLocation={home.location} shops={home.shopsAtLocation} allShops={home.allShops}
                             onSelectShop={home.selectShopById} onSelectNpc={home.selectNpcById}
                             onSelectLocation={chooseLocation} renderWorkspaceAction={renderFoundryAction} />
            </GridItem>

            <GridItem {...at('activeQuestNotes')}>
                <ActiveQuestNotes quest={activeQuests.activeQuest} onSaved={activeQuests.keepSavedNotes} />
            </GridItem>

            <GridItem {...at('activeQuests')}>
                <ActiveQuestPanel
                    quests={activeQuests.quests}
                    activeQuest={activeQuests.activeQuest}
                    onSelectQuest={activeQuests.selectQuest}
                />
            </GridItem>

            <GridItem {...at('citySelector')}>
                <CityNameSelector selectedLocation={home.location} onOpen={() => setLocationModalOpen(true)} />
            </GridItem>

            <GridItem {...at('reputation')}>
                <ReputationSliders />
            </GridItem>
        </div>
    );
}

/** Role play mode: location, shops, NPCs, quests and party. The grid starts after the saved layout is loaded. */
function RoleplayBoard() {
    const gridRef = useRef(null);
    const layout = useGridLayout(LAYOUT_PAGE.HOME, HOME_LAYOUT, HOME_COLUMNS, gridRef);
    const arrangeRequested = useArrangeRequest();
    const { ready, startArranging } = layout;

    // "Startseite anordnen" in the settings menu; the grid exists after ready (RoleplayGrid mounts first).
    useEffect(() => {
        if (!arrangeRequested || !ready) return;
        clearArrangeRequest();
        startArranging();
    }, [arrangeRequested, ready, startArranging]);

    return (
        <>
            {(layout.arranging || layout.status.error) && <GridLayoutToolbar layout={layout} />}
            {layout.ready && <RoleplayGrid key={layout.gridKey} gridRef={gridRef} at={layout.positionOf} />}
        </>
    );
}

/** Home page in the mode chosen in the navigation bar (HomeModeSwitch). */
// Large map: player view in Foundry (only with a connection to the RealmQuill module).
const renderFoundryAction = ({ drawnMapId }) => <FoundryPlayerViewButton drawnMapId={drawnMapId} />;

export default function HomePage() {
    const [mode] = useHomeMode();

    return (
        <main>
            {mode === HOME_MODE.COMBAT ? <CombatBoard /> : <RoleplayBoard />}
        </main>
    );
}
