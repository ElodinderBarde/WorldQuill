package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.world.entity.Faction;
import ch.Elodin.RealmQuill.slices.world.entity.FactionMember;
import ch.Elodin.RealmQuill.slices.world.entity.FactionMemberRole;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.FactionMemberRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.FactionMemberDTO;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Objects;

/** Representatives and members of a faction or religion: NPCs, independent of the clans. */
@Service
public class FactionMemberInteractor {

    static final int MAX_TITLE_LENGTH = 60;

    // Representatives first, then by name.
    private static final Comparator<FactionMemberDTO> ORDER = Comparator
            .comparing(FactionMemberDTO::role)
            .thenComparing(FactionMemberDTO::npcName, String.CASE_INSENSITIVE_ORDER);

    private final FactionMemberGateway memberGateway;
    private final EntityGatewayCatalog gatewayCatalog;

    public FactionMemberInteractor(FactionMemberGateway memberGateway, EntityGatewayCatalog gatewayCatalog) {
        this.memberGateway = memberGateway;
        this.gatewayCatalog = gatewayCatalog;
    }

    @Transactional(readOnly = true)
    public List<FactionMemberDTO> list(int factionId) {
        faction(factionId);
        return memberGateway.findByFaction(factionId).stream().map(FactionMemberDTO::of).sorted(ORDER).toList();
    }

    @Transactional
    public FactionMemberDTO add(int factionId, FactionMemberRequest request) {
        final Faction faction = faction(factionId);
        if (request.npcId() == null) {
            throw new IllegalArgumentException("Der NPC fehlt.");
        }
        final Npc npc = gatewayCatalog.gatewayFor(Npc.class).getById(request.npcId());
        if (npc.getCampaign() != null && npc.getCampaign().getId() != faction.getCampaign().getId()) {
            throw new IllegalArgumentException("Der NPC gehört zu einer anderen Welt.");
        }
        if (memberGateway.isMember(factionId, request.npcId())) {
            throw new IllegalArgumentException(npc.displayName() + " gehört schon zu " + faction.getName() + ".");
        }
        final FactionMember member = new FactionMember();
        member.setFaction(faction);
        member.setNpc(npc);
        apply(member, request);
        return FactionMemberDTO.of(memberGateway.save(member));
    }

    @Transactional
    public FactionMemberDTO update(int memberId, FactionMemberRequest request) {
        final FactionMember member = memberGateway.getById(memberId);
        if (request.npcId() != null && !Objects.equals(request.npcId(), member.getNpc().getNpc_ID())) {
            throw new IllegalArgumentException("Der NPC eines Mitglieds ändert sich nicht. Entfernen und neu hinzufügen.");
        }
        apply(member, request);
        return FactionMemberDTO.of(memberGateway.save(member));
    }

    @Transactional
    public void remove(int memberId) {
        memberGateway.delete(memberGateway.getById(memberId));
    }

    private void apply(FactionMember member, FactionMemberRequest request) {
        member.setRole(Objects.requireNonNullElse(request.role(), FactionMemberRole.MEMBER));
        member.setTitle(validTitle(request.title()));
    }

    private static String validTitle(String title) {
        if (title == null || title.isBlank()) {
            return null;
        }
        final String trimmed = title.trim();
        if (trimmed.length() > MAX_TITLE_LENGTH) {
            throw new IllegalArgumentException("Der Titel hat höchstens " + MAX_TITLE_LENGTH + " Zeichen.");
        }
        return trimmed;
    }

    private Faction faction(int factionId) {
        return gatewayCatalog.gatewayFor(Faction.class).getById(factionId);
    }
}
