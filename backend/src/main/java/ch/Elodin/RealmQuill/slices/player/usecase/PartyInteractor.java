package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.player.entity.ImportSource;
import ch.Elodin.RealmQuill.slices.player.entity.Party;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;
import ch.Elodin.RealmQuill.slices.player.usecase.model.PartyDTO;
import ch.Elodin.RealmQuill.slices.player.usecase.model.PurseDTO;
import ch.Elodin.RealmQuill.slices.player.usecase.model.RefreshResult;

import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.List;
import java.util.Objects;

/** Parties of player characters: any number of members, own cash, update of all members at once. */
public class PartyInteractor {

    static final int MAX_NAME_LENGTH = 100;

    private final PartyGateway partyGateway;
    private final PlayerCharacterGateway characterGateway;
    private final PlayerCharacterImportInteractor importInteractor;
    private final Clock clock;
    private final EntityNoteUpdater noteUpdater;

    public PartyInteractor(PartyGateway partyGateway, PlayerCharacterGateway characterGateway,
                           PlayerCharacterImportInteractor importInteractor, Clock clock, EntityNoteUpdater noteUpdater) {
        this.partyGateway = partyGateway;
        this.characterGateway = characterGateway;
        this.importInteractor = importInteractor;
        this.clock = clock;
        this.noteUpdater = noteUpdater;
    }

    @Transactional(readOnly = true)
    public List<PartyDTO> getAll() {
        final List<PlayerCharacter> characters = characterGateway.findAllOrderedByName();
        return partyGateway.findAllOrderedByName().stream().map(party -> toDto(party, characters)).toList();
    }

    @Transactional
    public PartyDTO create(String name) {
        final String validName = validName(name);
        requireUnusedName(validName, null);
        final Party party = partyGateway.save(new Party(validName, clock.instant()));
        return toDto(party, List.of());
    }

    @Transactional
    public PartyDTO rename(long partyId, String name) {
        final String validName = validName(name);
        requireUnusedName(validName, partyId);
        final Party party = partyGateway.modify(partyId, existing -> existing.setName(validName));
        return toDto(party, characterGateway.findAllOrderedByName());
    }

    /** The members stay, without party; the inventory and the info note of the party are deleted with it. */
    @Transactional
    public void delete(long partyId) {
        final Party party = partyGateway.getById(partyId);
        membersOf(party, characterGateway.findAllOrderedByName()).forEach(member -> member.setParty(null));
        noteUpdater.remove(party);
        partyGateway.delete(party);
    }

    /**
     * Makes the party the active one; every other party of the user becomes inactive.
     * partyId null: no active party, the home page shows all player characters.
     */
    @Transactional
    public void activate(Long partyId) {
        if (partyId != null) {
            partyGateway.getById(partyId);
        }
        for (final Party party : partyGateway.findAllOrderedByName()) {
            final boolean shouldBeActive = party.getId().equals(partyId);
            if (party.isActive() != shouldBeActive) {
                party.setActive(shouldBeActive);
                partyGateway.save(party);
            }
        }
    }

    /** partyId null: the character leaves its party. */
    @Transactional
    public void assign(long characterId, Long partyId) {
        final Party party = partyId == null ? null : partyGateway.getById(partyId);
        characterGateway.modify(characterId, character -> character.setParty(party));
    }

    @Transactional
    public PartyDTO updatePurse(long partyId, PurseDTO purse) {
        final Party party = partyGateway.modify(partyId, existing -> existing.setPurse(purse.toPurse()));
        return toDto(party, characterGateway.findAllOrderedByName());
    }

    /**
     * Updates every member with a D&D Beyond link; a member that fails does not stop the others.
     * Members from a PDF are reported as not updatable (they need a new PDF).
     */
    public List<RefreshResult> refreshAll(long partyId) {
        final Party party = partyGateway.getById(partyId);
        return membersOf(party, characterGateway.findAllOrderedByName()).stream().map(this::refresh).toList();
    }

    private RefreshResult refresh(PlayerCharacter member) {
        if (member.getImportSource() != ImportSource.DNDBEYOND) {
            return new RefreshResult(member.getId(), member.getCharacterName(), false, "aus PDF: neuen Bogen importieren");
        }
        try {
            importInteractor.refresh(member.getId());
            return new RefreshResult(member.getId(), member.getCharacterName(), true, "aktualisiert");
        } catch (RuntimeException e) {
            return new RefreshResult(member.getId(), member.getCharacterName(), false, e.getMessage());
        }
    }

    private PartyDTO toDto(Party party, List<PlayerCharacter> characters) {
        return new PartyDTO(party.getId(), party.getName(), PurseDTO.of(party.getPurse()),
                membersOf(party, characters).stream()
                        .map(member -> new PartyDTO.Member(member.getId(), member.getCharacterName(), member.getPlayerName()))
                        .toList(),
                party.isActive());
    }

    private static List<PlayerCharacter> membersOf(Party party, List<PlayerCharacter> characters) {
        return characters.stream()
                .filter(character -> character.getParty() != null && Objects.equals(character.getParty().getId(), party.getId()))
                .toList();
    }

    private void requireUnusedName(String name, Long ownId) {
        if (partyGateway.findAllOrderedByName().stream()
                .anyMatch(party -> party.getName().equalsIgnoreCase(name) && !Objects.equals(party.getId(), ownId))) {
            throw new IllegalArgumentException("Eine Party mit dem Namen " + name + " existiert bereits.");
        }
    }

    static String validName(String name) {
        final String trimmed = name == null ? "" : name.trim();
        if (trimmed.isEmpty() || trimmed.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name der Party muss 1 bis " + MAX_NAME_LENGTH + " Zeichen haben.");
        }
        return trimmed;
    }
}
