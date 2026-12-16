package ch.Elodin.RealmQuill.slices.map.adapter.publication;

import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.ClassGeneration;
import ch.Elodin.RealmQuill.slices.map.usecase.ShopStaff.StaffOrder;
import ch.Elodin.RealmQuill.slices.map.usecase.model.StaffPosition;
import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcDraftMapper;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGeneratorInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcWriteInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.anySet;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class GeneratedShopStaffTest {

    private static final long WORLD_ID = 4L;
    private static final StaffPosition HOST = new StaffPosition(10, "Wirt");
    private static final StaffPosition SMITH = new StaffPosition(11, "Schmied");
    private static final StaffPosition COOK = new StaffPosition(12, "Koch");

    private final NpcGeneratorInteractor generator = mock(NpcGeneratorInteractor.class);
    private final NpcDraftMapper draftMapper = mock(NpcDraftMapper.class);
    private final NpcWriteInteractor writer = mock(NpcWriteInteractor.class);
    private final GeneratedShopStaff staff = new GeneratedShopStaff(generator, draftMapper, writer);

    @Test
    @SuppressWarnings("unchecked")
    void hiresTheStaffOfAllShopsWithOneGeneratorCallAndOneWrite() {
        when(generator.generateAll(anyList(), anySet(), eq(ClassGeneration.SOMETIMES))).thenAnswer(call ->
                IntStream.range(0, ((List<NpcWriteDTO>) call.getArgument(0)).size()).mapToObj(index -> mock(NpcProfile.class)).toList());
        when(draftMapper.toDraft(any())).thenAnswer(call -> new NpcWriteDTO());
        when(writer.createNpcs(anyList())).thenAnswer(call ->
                ((List<NpcWriteDTO>) call.getArgument(0)).stream().map(draft -> new Npc()).toList());

        final int count = staff.hire(List.of(new StaffOrder(1, List.of(HOST, COOK)), new StaffOrder(2, List.of(SMITH, COOK))),
                WORLD_ID, "Karte X.");

        assertThat(count).isEqualTo(4);
        verify(generator, times(1)).generateAll(anyList(), anySet(), eq(ClassGeneration.SOMETIMES));
        final ArgumentCaptor<List<NpcWriteDTO>> written = ArgumentCaptor.forClass(List.class);
        verify(writer, times(1)).createNpcs(written.capture());
        assertThat(written.getValue()).extracting(NpcWriteDTO::getShopId).containsExactly(1, 1, 2, 2);
        // The ids of the positions, no lookup by name.
        assertThat(written.getValue()).extracting(NpcWriteDTO::getShopEmployeeRole).containsExactly(10, 12, 11, 12);
        assertThat(written.getValue()).extracting(NpcWriteDTO::getNotes).containsOnly("Karte X.");
        assertThat(written.getValue()).allSatisfy(npc -> assertThat(npc.getCampaignId()).isEqualTo(4));
    }
}
