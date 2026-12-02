package ch.Elodin.RealmQuill.slices.player.usecase.model;

import java.util.List;

/** Party with its members (ids and names) and its group cash. */
public record PartyDTO(Long id, String name, PurseDTO purse, List<Member> members, boolean active) {

    public record Member(Long id, String characterName, String playerName) {
    }
}
