package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.model.request.PageQuery;
import ch.Elodin.RealmQuill.core.usecase.model.response.PageResult;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.Stats;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcFilterRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class NpcQueryInteractorTest {

    private static final int NPC_WITH_STATS_ID = 1;
    private static final int NPC_WITHOUT_STATS_ID = 2;
    private static final long TOTAL_ITEMS = 120;

    private NpcGateway npcGateway;
    private StatsGateway statsGateway;
    private NpcQueryInteractor interactor;

    @BeforeEach
    void setUp() {
        npcGateway = mock(NpcGateway.class);
        statsGateway = mock(StatsGateway.class);
        interactor = new NpcQueryInteractor(npcGateway, statsGateway, mock(SubclassGateway.class),
                mock(EntityGatewayCatalog.class));
    }

    @Test
    void getPage_loadsStatsOfThePageWithOneCall() {
        final Npc withStats = npc(NPC_WITH_STATS_ID);
        final Npc withoutStats = npc(NPC_WITHOUT_STATS_ID);
        final Stats stats = new Stats();
        stats.setNpc(withStats);
        final PageQuery page = PageQuery.of(0, null);
        final NpcFilterRequest filter = new NpcFilterRequest();
        when(npcGateway.findPage(filter, page))
                .thenReturn(new PageResult<>(List.of(withStats, withoutStats), 0, page.size(), TOTAL_ITEMS));
        when(statsGateway.findByNpcs(List.of(withStats, withoutStats))).thenReturn(List.of(stats));

        final PageResult<NpcProfile> result = interactor.getPage(filter, page);

        assertEquals(TOTAL_ITEMS, result.totalItems());
        assertSame(stats, result.items().get(0).stats());
        assertNull(result.items().get(1).stats());
        verify(statsGateway, times(1)).findByNpcs(any());
        verify(statsGateway, never()).findByNpc(any());
        verify(npcGateway, never()).findAll();
    }

    private static Npc npc(int id) {
        final Npc npc = new Npc();
        npc.setNpc_ID(id);
        return npc;
    }
}
