package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

import ch.Elodin.RealmQuill.slices.world.entity.FactionMember;
import ch.Elodin.RealmQuill.slices.world.entity.FactionMemberRole;

public record FactionMemberDTO(int id, int factionId, int npcId, String npcName, FactionMemberRole role, String title) {

    public static FactionMemberDTO of(FactionMember member) {
        return new FactionMemberDTO(member.getId(), member.getFaction().getId(), member.getNpc().getNpc_ID(),
                member.getNpc().displayName(), member.getRole(), member.getTitle());
    }
}
