package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Firstname;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Faction;
import ch.Elodin.RealmQuill.slices.world.entity.FactionMember;
import ch.Elodin.RealmQuill.slices.world.entity.FactionMemberRole;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.FactionMemberRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.FactionMemberDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class FactionMemberInteractorTest {

    private static final int FACTION_ID = 3;
    private static final int NPC_ID = 8;
    private static final int OTHER_WORLD_NPC_ID = 9;

    private final FactionMemberGateway memberGateway = mock(FactionMemberGateway.class);
    private final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Faction, Integer> factions = mock(EntityGateway.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Npc, Integer> npcs = mock(EntityGateway.class);
    private final FactionMemberInteractor interactor = new FactionMemberInteractor(memberGateway, catalog);

    private final Faction faction = faction();

    @BeforeEach
    void setUp() {
        // gatewayFor has a free type parameter for the id: doReturn avoids the generic mismatch.
        doReturn(factions).when(catalog).gatewayFor(Faction.class);
        doReturn(npcs).when(catalog).gatewayFor(Npc.class);
        when(factions.getById(FACTION_ID)).thenReturn(faction);
        when(npcs.getById(NPC_ID)).thenReturn(npc(NPC_ID, 1));
        when(npcs.getById(OTHER_WORLD_NPC_ID)).thenReturn(npc(OTHER_WORLD_NPC_ID, 2));
        when(memberGateway.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void add_trimsTheTitle_andDefaultsToMember() {
        final FactionMemberDTO added = interactor.add(FACTION_ID, new FactionMemberRequest(NPC_ID, null, "  Hohepriester "));

        assertEquals(FactionMemberRole.MEMBER, added.role());
        assertEquals("Hohepriester", added.title());
        assertEquals(NPC_ID, added.npcId());
    }

    @Test
    void add_refusesDuplicatesOtherWorldsAndLongTitles() {
        when(memberGateway.isMember(FACTION_ID, NPC_ID)).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> interactor.add(FACTION_ID, new FactionMemberRequest(NPC_ID, null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.add(FACTION_ID, new FactionMemberRequest(OTHER_WORLD_NPC_ID, null, null)));
        assertThrows(IllegalArgumentException.class, () -> interactor.add(FACTION_ID, new FactionMemberRequest(null, null, null)));
        verify(memberGateway, never()).save(any());

        when(memberGateway.isMember(FACTION_ID, NPC_ID)).thenReturn(false);
        final String tooLong = "x".repeat(FactionMemberInteractor.MAX_TITLE_LENGTH + 1);
        assertThrows(IllegalArgumentException.class, () -> interactor.add(FACTION_ID, new FactionMemberRequest(NPC_ID, null, tooLong)));
    }

    @Test
    void update_changesRoleAndTitle_butNotTheNpc() {
        final FactionMember member = member(5, npc(NPC_ID, 1), FactionMemberRole.MEMBER);
        when(memberGateway.getById(5)).thenReturn(member);

        final FactionMemberDTO changed = interactor.update(5, new FactionMemberRequest(null, FactionMemberRole.REPRESENTATIVE, " "));

        assertEquals(FactionMemberRole.REPRESENTATIVE, changed.role());
        assertNull(changed.title());
        assertThrows(IllegalArgumentException.class,
                () -> interactor.update(5, new FactionMemberRequest(OTHER_WORLD_NPC_ID, FactionMemberRole.MEMBER, null)));
    }

    @Test
    void list_representativesFirst_thenByName() {
        when(memberGateway.findByFaction(FACTION_ID)).thenReturn(List.of(
                member(1, npc(1, 1, "Zora"), FactionMemberRole.MEMBER),
                member(2, npc(2, 1, "berta"), FactionMemberRole.MEMBER),
                member(3, npc(3, 1, "Yves"), FactionMemberRole.REPRESENTATIVE)));

        assertEquals(List.of("Yves", "berta", "Zora"), interactor.list(FACTION_ID).stream().map(FactionMemberDTO::npcName).toList());
    }

    private FactionMember member(int id, Npc npc, FactionMemberRole role) {
        final FactionMember member = new FactionMember();
        member.setId(id);
        member.setFaction(faction);
        member.setNpc(npc);
        member.setRole(role);
        return member;
    }

    private static Faction faction() {
        final Faction faction = new Faction();
        faction.setId(FACTION_ID);
        faction.setName("Tempel");
        faction.setCampaign(campaign(1));
        return faction;
    }

    private static Npc npc(int id, int campaignId) {
        final Npc npc = new Npc();
        npc.setNpc_ID(id);
        npc.setCampaign(campaign(campaignId));
        return npc;
    }

    private static Npc npc(int id, int campaignId, String firstName) {
        final Npc npc = npc(id, campaignId);
        final Firstname name = new Firstname();
        name.setFirstname(firstName);
        npc.setFirstname(name);
        return npc;
    }

    private static Campaign campaign(int id) {
        final Campaign campaign = new Campaign();
        campaign.setId(id);
        return campaign;
    }
}
