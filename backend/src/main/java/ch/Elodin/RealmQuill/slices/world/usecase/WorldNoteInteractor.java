package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.player.entity.Party;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerBackstory;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.Battlemap;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.City;
import ch.Elodin.RealmQuill.slices.world.entity.Faction;
import ch.Elodin.RealmQuill.slices.world.entity.Site;
import ch.Elodin.RealmQuill.slices.world.entity.Village;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

/** Saves the note of any entity of the World tree, also when the entity has no note yet. */
@Service
public class WorldNoteInteractor {

    private static final Map<WorldNodeType, Class<? extends NoteOwner>> ENTITY_TYPES = Map.of(
            WorldNodeType.CAMPAIGN, Campaign.class,
            WorldNodeType.FACTION, Faction.class,
            WorldNodeType.CITY, City.class,
            WorldNodeType.VILLAGE, Village.class,
            WorldNodeType.SITE, Site.class,
            WorldNodeType.BATTLEMAP, Battlemap.class,
            WorldNodeType.SHOP, Shop.class,
            WorldNodeType.CLAN, Clan.class,
            WorldNodeType.QUEST, Quest.class,
            WorldNodeType.NPC, Npc.class);

    private final EntityGatewayCatalog gatewayCatalog;
    private final EntityNoteUpdater noteUpdater;

    public WorldNoteInteractor(EntityGatewayCatalog gatewayCatalog, EntityNoteUpdater noteUpdater) {
        this.gatewayCatalog = gatewayCatalog;
        this.noteUpdater = noteUpdater;
    }

    /**
     * @return id of the note of the entity (null when the entity had no note and the text is empty)
     * @throws IllegalArgumentException for a node type without note (group, inventories)
     */
    @Transactional
    public Long saveNote(WorldNodeType type, int id, String content) {
        switch (type) {
            case PARTY -> {
                return gatewayCatalog.<Party, Long>gatewayFor(Party.class)
                        .modify((long) id, party -> noteUpdater.write(party, content)).getNoteId();
            }
            case PLAYER -> {
                return gatewayCatalog.<PlayerCharacter, Long>gatewayFor(PlayerCharacter.class)
                        .modify((long) id, player -> noteUpdater.write(player, content)).getNoteId();
            }
            case PLAYER_BACKSTORY -> {
                return gatewayCatalog.<PlayerCharacter, Long>gatewayFor(PlayerCharacter.class)
                        .modify((long) id, player -> noteUpdater.write(new PlayerBackstory(player), content)).getBackstoryNoteId();
            }
            default -> {
                // entities with an int id below
            }
        }
        final Class<? extends NoteOwner> entityType = ENTITY_TYPES.get(type);
        if (entityType == null) {
            throw new IllegalArgumentException("Dieser Eintrag hat keine Notiz: " + type);
        }
        return save(entityType, id, content);
    }

    private <T extends NoteOwner> Long save(Class<T> entityType, int id, String content) {
        final EntityGateway<T, Integer> gateway = gatewayCatalog.gatewayFor(entityType);
        final T entity = gateway.modify(id, owner -> noteUpdater.write(owner, content));
        return entity.getNoteId();
    }
}
