package ch.Elodin.RealmQuill.slices.map.adapter.publication;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.map.usecase.ShopStaff.StaffOrder;
import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcDraftMapper;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGeneratorInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcWriteInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopEmployee;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anySet;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class GeneratedShopStaffTest {

    private static final long WORLD_ID = 4L;

    private final NpcGeneratorInteractor generator = mock(NpcGeneratorInteractor.class);
    private final NpcDraftMapper draftMapper = mock(NpcDraftMapper.class);
    private final NpcWriteInteractor writer = mock(NpcWriteInteractor.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<ShopEmployee, Integer> roles = mock(EntityGateway.class);
    private final EntityGatewayCatalog gateways = new EntityGatewayCatalog() {
        @Override
        @SuppressWarnings("unchecked")
        public <T, I> EntityGateway<T, I> gatewayFor(Class<T> entityType) {
            return (EntityGateway<T, I>) roles;
        }
    };
    private final GeneratedShopStaff staff = new GeneratedShopStaff(generator, draftMapper, writer, gateways);

    private static ShopEmployee role(int id, String position) {
        final ShopEmployee role = new ShopEmployee();
        role.setId(id);
        role.setPosition(position);
        return role;
    }

    @Test
    @SuppressWarnings("unchecked")
    void hiresTheStaffOfAllShopsWithOneGeneratorCallAndOneWrite() {
        when(generator.generateAll(anyList(), anySet())).thenAnswer(call ->
                IntStream.range(0, ((List<NpcWriteDTO>) call.getArgument(0)).size()).mapToObj(index -> mock(NpcProfile.class)).toList());
        when(draftMapper.toDraft(any())).thenAnswer(call -> new NpcWriteDTO());
        when(writer.createNpcs(anyList())).thenAnswer(call ->
                ((List<NpcWriteDTO>) call.getArgument(0)).stream().map(draft -> new Npc()).toList());
        when(roles.findAll()).thenReturn(List.of(role(10, "Wirt"), role(11, "besitzer ")));
        when(roles.save(any())).thenAnswer(call -> {
            final ShopEmployee created = call.getArgument(0);
            created.setId(12);
            return created;
        });

        final int count = staff.hire(List.of(new StaffOrder(1, List.of("Wirt", "Koch")), new StaffOrder(2, List.of("Besitzer", "Koch"))),
                WORLD_ID, "Karte X.");

        assertThat(count).isEqualTo(4);
        verify(generator, times(1)).generateAll(anyList(), anySet());
        final ArgumentCaptor<List<NpcWriteDTO>> written = ArgumentCaptor.forClass(List.class);
        verify(writer, times(1)).createNpcs(written.capture());
        assertThat(written.getValue()).extracting(NpcWriteDTO::getShopId).containsExactly(1, 1, 2, 2);
        // Existing roles by name (case and spaces ignored); "Koch" is new and created once.
        assertThat(written.getValue()).extracting(NpcWriteDTO::getShopEmployeeRole).containsExactly(10, 12, 11, 12);
        verify(roles, times(1)).save(any());
        assertThat(written.getValue()).extracting(NpcWriteDTO::getNotes).containsOnly("Karte X.");
        assertThat(written.getValue()).allSatisfy(npc -> assertThat(npc.getCampaignId()).isEqualTo(4));
    }
}
