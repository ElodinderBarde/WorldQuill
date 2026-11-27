package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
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
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.TalkingStyle;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Trousers;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcPreviewRequest;

import org.springframework.stereotype.Service;

@Service
public class NpcGeneratorInteractor {

    private final EntityGatewayCatalog catalog;
    private final RandomSelector randomSelector;
    private final NpcGateway npcGateway;

    public NpcGeneratorInteractor(EntityGatewayCatalog catalog, RandomSelector randomSelector, NpcGateway npcGateway) {
        this.catalog = catalog;
        this.randomSelector = randomSelector;
        this.npcGateway = npcGateway;
    }

    public Npc generateAndSave() {
        return npcGateway.save(generateRandomNpc());
    }

    /** Random NPC; every value the user has chosen replaces the random one. Not saved. */
    public Npc generatePreviewNpc(NpcPreviewRequest request) {
        final Npc npc = generateRandomNpc();
        override(request.getFirstnameId(), Firstname.class, npc::setFirstname);
        override(request.getLastnameId(), Lastname.class, npc::setLastname);
        override(request.getRaceId(), Race.class, npc::setRace);
        override(request.getClassId(), NpcClass.class, npc::setNpcClass);
        override(request.getSubclassId(), Subclass.class, npc::setSubclass);
        override(request.getLevelId(), Level.class, npc::setLevel);
        override(request.getClanId(), Clan.class, npc::setClan);
        if (request.getClanPosition() != null && !request.getClanPosition().isBlank()) {
            npc.setClan_position(request.getClanPosition());
        }
        npc.setSymbol(null);
        return npc;
    }

    public Npc generateRandomNpc() {
        final Npc npc = new Npc();
        npc.setFirstname(random(Firstname.class));
        npc.setLastname(random(Lastname.class));
        npc.setRace(random(Race.class));
        npc.setArmor_ID(random(Armor.class));
        npc.setBackground(random(Background.class));
        npc.setBeardstyle(random(Beardstyle.class));
        npc.setBetonung(random(Betonung.class));
        npc.setDislikes(random(Dislikes.class));
        npc.setFlaw(random(Flaw.class));
        npc.setGender(random(Gender.class));
        npc.setHaircolor(random(Haircolor.class));
        npc.setHairstyle(random(Hairstyle.class));
        npc.setIdeals(random(Ideals.class));
        npc.setJackets(random(Jackets.class));
        npc.setJewellery(random(Jewellery.class));
        npc.setNpcClass(random(NpcClass.class));
        npc.setKleidungQuali(random(KleidungQuali.class));
        npc.setLevel(random(Level.class));
        npc.setLikes(random(Likes.class));
        npc.setOtherDescription(random(OtherDescription.class));
        npc.setPersonality(random(Personality.class));
        npc.setTalkingstyle(random(TalkingStyle.class));
        npc.setTrousers(random(Trousers.class));
        return npc;
    }

    private <T> T random(Class<T> type) {
        return randomSelector.pickOne(catalog.gatewayFor(type).findAll())
                .orElseThrow(() -> new IllegalStateException("Leere Liste beim NPC generieren: " + type.getSimpleName()));
    }

    private <T> void override(Integer id, Class<T> type, java.util.function.Consumer<T> setter) {
        if (id != null) {
            setter.accept(catalog.<T, Integer>gatewayFor(type).getById(id));
        }
    }
}
