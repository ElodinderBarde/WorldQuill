package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.ExpectedVersion;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.clan.usecase.ClanGateway;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.Stats;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Armor;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Background;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Beardstyle;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Betonung;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Dislikes;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Firstname;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Flaw;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Gender;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Haircolor;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Hairstyle;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Ideals;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Jackets;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Jewellery;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.KleidungQuali;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Lastname;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Level;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Likes;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.OtherDescription;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Personality;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Picture;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.TalkingStyle;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Trousers;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopCustomer;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopPositionAccess;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopRelations;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Stream;

@Service
public class NpcWriteInteractor {

    private static final String NPC = "NPC";

    private final NpcGateway npcGateway;
    private final StatsGateway statsGateway;
    private final ClanGateway clanGateway;
    private final EntityGatewayCatalog catalog;
    private final EntityNoteUpdater noteUpdater;
    private final ShopPositionAccess positions;

    public NpcWriteInteractor(NpcGateway npcGateway, StatsGateway statsGateway, ClanGateway clanGateway,
                              EntityGatewayCatalog catalog,
                              EntityNoteUpdater noteUpdater, ShopPositionAccess positions) {
        this.npcGateway = npcGateway;
        this.statsGateway = statsGateway;
        this.clanGateway = clanGateway;
        this.catalog = catalog;
        this.noteUpdater = noteUpdater;
        this.positions = positions;
    }

    /** Returns the saved NPC, so that callers can link it (for example to generated relatives). */
    @Transactional
    public Npc createNpc(NpcWriteDTO request) {
        return create(request, new HashSet<>(npcGateway.findUsedNames()));
    }

    /**
     * Several NPCs in one step (staff of a published map). The used names are read once: one query per NPC
     * made a large publication slow, because every query first checks all entities of the long transaction.
     */
    @Transactional
    public List<Npc> createNpcs(List<NpcWriteDTO> requests) {
        final Set<NpcGateway.NameKey> usedNames = new HashSet<>(npcGateway.findUsedNames());
        return requests.stream().map(request -> create(request, usedNames)).toList();
    }

    /** usedNames: names of the saved NPCs; the new name is added, so that a batch cannot use it twice. */
    private Npc create(NpcWriteDTO request, Set<NpcGateway.NameKey> usedNames) {
        final Npc npc = new Npc();
        setRequiredAttributes(npc, request, usedNames);
        setOptionalAttributes(npc, request);
        final Npc savedNpc = npcGateway.save(npc);
        if (hasStats(request)) {
            statsGateway.save(buildStats(request, savedNpc));
        }
        if (hasShopRelation(request)) {
            savedNpc.setShop_relations_ID(catalog.<ShopRelations, Integer>gatewayFor(ShopRelations.class)
                    .save(buildShopRelation(request)));
            return npcGateway.save(savedNpc);
        }
        return savedNpc;
    }

    /** Replaces all attributes; optional ids that do not exist clear the attribute. */
    @Transactional
    public void updateNpc(int id, ExpectedVersion expected, NpcWriteDTO request) {
        final Npc npc = loadNpc(id, expected);
        npc.setFirstname(required(Firstname.class, request.getFirstnameId()));
        npc.setLastname(required(Lastname.class, request.getLastnameId()));
        npc.setNpc_age(request.getNpc_age());
        npc.setGender(required(Gender.class, request.getGenderId()));
        npc.setRace(required(Race.class, request.getRaceId()));
        npc.setLevel(required(Level.class, request.getLevelId()));
        npc.setSymbol(request.getSymbol());
        npc.setClan_position(request.getClan_position());
        npc.setPersonality(optional(Personality.class, request.getPersonalityId()));
        npc.setOtherDescription(optional(OtherDescription.class, request.getOtherDescriptionId()));
        npc.setLikes(optional(Likes.class, request.getLikesId()));
        npc.setDislikes(optional(Dislikes.class, request.getDislikesId()));
        npc.setIdeals(optional(Ideals.class, request.getIdealsId()));
        npc.setKleidungQuali(optional(KleidungQuali.class, request.getKleidungQualiId()));
        npc.setJackets(optional(Jackets.class, request.getJacketsId()));
        npc.setTrousers(optional(Trousers.class, request.getTrousersId()));
        npc.setHairstyle(optional(Hairstyle.class, request.getHairstyleId()));
        npc.setHaircolor(optional(Haircolor.class, request.getHaircolorId()));
        npc.setBeardstyle(optional(Beardstyle.class, request.getBeardstyleId()));
        npc.setArmor_ID(optional(Armor.class, request.getArmorId()));
        npc.setNpcClass(optional(NpcClass.class, request.getClassId()));
        npc.setSubclass(optional(Subclass.class, request.getSubclassId()));
        npc.setBetonung(optional(Betonung.class, request.getBetonungId()));
        npc.setFlaw(optional(Flaw.class, request.getFlawId()));
        npc.setJewellery(optional(Jewellery.class, request.getJewelleryId()));
        npc.setBackground(optional(Background.class, request.getBackgroundId()));
        npc.setTalkingstyle(optional(TalkingStyle.class, request.getTalkingstyleId()));
        npc.setPicture(optional(Picture.class, request.getPictureId()));
        npc.setClan(optional(Clan.class, request.getClanId()));
        npc.setShop_relations_ID(optional(ShopRelations.class, request.getShopRelationsId()));
        noteUpdater.write(npc, request.getNotes());
        npcGateway.save(npc);
    }

    public void updateNotes(int id, String notes) {
        npcGateway.modify(id, npc -> noteUpdater.write(npc, notes));
    }

    /** The party has met the NPC (or not): figure "NPCs getroffen" of the dashboard. */
    public void updateMet(int id, boolean met) {
        npcGateway.modify(id, npc -> npc.setMet(met));
    }

    @Transactional
    public void updateClanPosition(int id, ExpectedVersion expected, String clanPosition) {
        final Npc npc = loadNpc(id, expected);
        npc.setClan_position(clanPosition);
        npcGateway.save(npc);
    }

    @Transactional
    public void assignClan(int id, ExpectedVersion expected, String clanName) {
        final Npc npc = loadNpc(id, expected);
        npc.setClan(clanGateway.findByClan(clanName)
                .orElseThrow(() -> new NotFoundException(clanGateway.entityName(), clanName)));
        npcGateway.save(npc);
    }

    /** Loads the NPC in the running transaction, so the check and the change see the same version. */
    private Npc loadNpc(int id, ExpectedVersion expected) {
        final Npc npc = npcGateway.getById(id);
        expected.verify(NPC, id, npc.getVersion());
        return npc;
    }

    private void setRequiredAttributes(Npc npc, NpcWriteDTO request, Set<NpcGateway.NameKey> usedNames) {
        final Race race = mandatory(Race.class, request.getRaceId(), "Die Rasse");
        final Gender gender = mandatory(Gender.class, request.getGenderId(), "Das Geschlecht");
        final Firstname firstname = firstnameFor(request.getFirstnameId(), race, gender);
        final Lastname lastname = lastnameFor(request.getLastnameId(), race);
        final Level level = mandatory(Level.class, request.getLevelId(), "Das Level");
        requireFreeName(firstname, lastname, usedNames);
        npc.setFirstname(firstname);
        npc.setLastname(lastname);
        npc.setRace(race);
        npc.setGender(gender);
        npc.setLevel(level);
        noteUpdater.write(npc, request.getNotes());
        npc.setNpc_age(request.getNpc_age());
        npc.setSymbol(request.getSymbol());
        npc.setClan_position(request.getClan_position());
    }

    /** The database allows each name pair once per user; a clear message instead of a constraint error. */
    private void requireFreeName(Firstname firstname, Lastname lastname, Set<NpcGateway.NameKey> usedNames) {
        if (!usedNames.add(new NpcGateway.NameKey(firstname.getId(), lastname.getId()))) {
            throw new IllegalArgumentException("Ein NPC mit dem Namen " + firstname.getFirstname() + " "
                    + lastname.getLastname() + " existiert bereits.");
        }
    }

    private Firstname firstnameFor(Integer firstnameId, Race race, Gender gender) {
        if (firstnameId == null) {
            throw new IllegalArgumentException("Der Vorname fehlt. Bitte einen Vornamen wählen.");
        }
        final Firstname firstname = mandatory(Firstname.class, firstnameId, "Der Vorname");
        // Objects.equals: older names without race give a clear message instead of an error 500.
        if (!Objects.equals(firstname.getRace(), race)) {
            throw new IllegalArgumentException("Der Vorname " + firstname.getFirstname() + " gehört zur Rasse "
                    + nameOf(firstname.getRace()) + ", nicht zu " + race.getRacename()
                    + ". Bitte einen anderen Vornamen wählen.");
        }
        if (!Objects.equals(firstname.getGender(), gender)) {
            throw new IllegalArgumentException("Der Vorname " + firstname.getFirstname() + " ist "
                    + (firstname.getGender() == null ? "ohne Geschlecht" : "für " + firstname.getGender().getGendername())
                    + " eingetragen, nicht für " + gender.getGendername() + ". Bitte einen anderen Vornamen wählen.");
        }
        return firstname;
    }

    private Lastname lastnameFor(Integer lastnameId, Race race) {
        if (lastnameId == null) {
            throw new IllegalArgumentException("Der Nachname fehlt. Bitte einen Nachnamen wählen.");
        }
        final Lastname lastname = mandatory(Lastname.class, lastnameId, "Der Nachname");
        if (!Objects.equals(lastname.getRace(), race)) {
            throw new IllegalArgumentException("Der Nachname " + lastname.getLastname() + " gehört zur Rasse "
                    + nameOf(lastname.getRace()) + ", nicht zu " + race.getRacename()
                    + ". Bitte einen anderen Nachnamen wählen.");
        }
        return lastname;
    }

    private void setOptionalAttributes(Npc npc, NpcWriteDTO request) {
        catalog.resolveAndSet(request.getPersonalityId(), Personality.class, npc::setPersonality);
        catalog.resolveAndSet(request.getOtherDescriptionId(), OtherDescription.class, npc::setOtherDescription);
        catalog.resolveAndSet(request.getLikesId(), Likes.class, npc::setLikes);
        catalog.resolveAndSet(request.getDislikesId(), Dislikes.class, npc::setDislikes);
        catalog.resolveAndSet(request.getIdealsId(), Ideals.class, npc::setIdeals);
        catalog.resolveAndSet(request.getKleidungQualiId(), KleidungQuali.class, npc::setKleidungQuali);
        catalog.resolveAndSet(request.getJacketsId(), Jackets.class, npc::setJackets);
        catalog.resolveAndSet(request.getTrousersId(), Trousers.class, npc::setTrousers);
        catalog.resolveAndSet(request.getHairstyleId(), Hairstyle.class, npc::setHairstyle);
        catalog.resolveAndSet(request.getHaircolorId(), Haircolor.class, npc::setHaircolor);
        catalog.resolveAndSet(request.getBeardstyleId(), Beardstyle.class, npc::setBeardstyle);
        catalog.resolveAndSet(request.getBetonungId(), Betonung.class, npc::setBetonung);
        catalog.resolveAndSet(request.getClassId(), NpcClass.class, npc::setNpcClass);
        catalog.resolveAndSet(request.getSubclassId(), Subclass.class, npc::setSubclass);
        catalog.resolveAndSet(request.getJewelleryId(), Jewellery.class, npc::setJewellery);
        catalog.resolveAndSet(request.getPictureId(), Picture.class, npc::setPicture);
        catalog.resolveAndSet(request.getFlawId(), Flaw.class, npc::setFlaw);
        catalog.resolveAndSet(request.getTalkingstyleId(), TalkingStyle.class, npc::setTalkingstyle);
        catalog.resolveAndSet(request.getBackgroundId(), Background.class, npc::setBackground);
        catalog.resolveAndSet(request.getArmorId(), Armor.class, npc::setArmor_ID);
        catalog.resolveAndSet(request.getShopRelationsId(), ShopRelations.class, npc::setShop_relations_ID);
        catalog.resolveAndSet(request.getClanId(), Clan.class, npc::setClan);
        // Without campaign the NPC is missing in the World tree of its campaign.
        catalog.resolveAndSet(request.getCampaignId(), Campaign.class, npc::setCampaign);
    }

    private boolean hasStats(NpcWriteDTO request) {
        return Stream.of(request.getStrength(), request.getDexterity(), request.getConstitution(),
                request.getIntelligence(), request.getWisdom(), request.getCharisma()).anyMatch(value -> value != null);
    }

    private boolean hasShopRelation(NpcWriteDTO request) {
        return request.getShopId() != null || request.getShopEmployeeRole() != null
                || request.getShopCustomerRole() != null;
    }

    private Stats buildStats(NpcWriteDTO request, Npc npc) {
        final Stats stats = new Stats();
        stats.setNpc(npc);
        stats.setStrength(valueOrZero(request.getStrength()));
        stats.setDexterity(valueOrZero(request.getDexterity()));
        stats.setConstitution(valueOrZero(request.getConstitution()));
        stats.setIntelligence(valueOrZero(request.getIntelligence()));
        stats.setWisdom(valueOrZero(request.getWisdom()));
        stats.setCharisma(valueOrZero(request.getCharisma()));
        return stats;
    }

    private ShopRelations buildShopRelation(NpcWriteDTO request) {
        final ShopRelations relation = new ShopRelations();
        if (request.getShopId() != null) {
            relation.setShop(mandatory(Shop.class, request.getShopId(), "Der Shop"));
        }
        if (request.getShopEmployeeRole() != null) {
            relation.setShopEmployeeRole(positions.requireAssignable(request.getShopEmployeeRole()));
        }
        if (request.getShopCustomerRole() != null) {
            relation.setShopCustomerRole(mandatory(ShopCustomer.class, request.getShopCustomerRole(),
                    "Die Kundenrolle"));
        }
        return relation;
    }

    /** Missing reference in user input: 400 with a message that names the field (subject, e.g. "Die Rasse"). */
    private <T> T mandatory(Class<T> type, Integer id, String subject) {
        if (id == null) {
            throw new IllegalArgumentException(subject + " fehlt. Bitte eine Auswahl treffen.");
        }
        return catalog.<T, Integer>findById(type, id).orElseThrow(() -> new IllegalArgumentException(
                subject + " (Nr. " + id + ") existiert nicht mehr. Bitte die Seite neu laden und neu wählen."));
    }

    /** Older names have no race. */
    private String nameOf(Race race) {
        return race == null ? "(keine)" : race.getRacename();
    }

    private <T> T required(Class<T> type, Integer id) {
        return catalog.<T, Integer>gatewayFor(type).getById(id);
    }

    private <T> T optional(Class<T> type, Integer id) {
        return catalog.<T, Integer>findById(type, id).orElse(null);
    }

    private int valueOrZero(Integer value) {
        return value != null ? value : 0;
    }
}
