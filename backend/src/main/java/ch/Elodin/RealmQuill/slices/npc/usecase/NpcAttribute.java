package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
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

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.function.BiConsumer;
import java.util.function.Function;
import java.util.function.ToIntFunction;

/**
 * Values of an NPC that come from a lookup table and can be changed one by one on the NPC page.
 * required: the NPC must always have this value (name, race, gender, level).
 */
public enum NpcAttribute {
    FIRSTNAME(true, slot(Firstname.class, Npc::getFirstname, Npc::setFirstname, Firstname::getId)),
    LASTNAME(true, slot(Lastname.class, Npc::getLastname, Npc::setLastname, Lastname::getId)),
    RACE(true, slot(Race.class, Npc::getRace, Npc::setRace, Race::getId)),
    GENDER(true, slot(Gender.class, Npc::getGender, Npc::setGender, Gender::getId)),
    LEVEL(true, slot(Level.class, Npc::getLevel, Npc::setLevel, Level::getId)),
    CLASS(false, slot(NpcClass.class, Npc::getNpcClass, Npc::setNpcClass, NpcClass::getId)),
    SUBCLASS(false, slot(Subclass.class, Npc::getSubclass, Npc::setSubclass, Subclass::getId)),
    ARMOR(false, slot(Armor.class, Npc::getArmor_ID, Npc::setArmor_ID, Armor::getId)),
    BACKGROUND(false, slot(Background.class, Npc::getBackground, Npc::setBackground, Background::getId)),
    PERSONALITY(false, slot(Personality.class, Npc::getPersonality, Npc::setPersonality, Personality::getId)),
    OTHER_DESCRIPTION(false, slot(OtherDescription.class, Npc::getOtherDescription, Npc::setOtherDescription,
            OtherDescription::getId)),
    LIKES(false, slot(Likes.class, Npc::getLikes, Npc::setLikes, Likes::getId)),
    DISLIKES(false, slot(Dislikes.class, Npc::getDislikes, Npc::setDislikes, Dislikes::getId)),
    IDEALS(false, slot(Ideals.class, Npc::getIdeals, Npc::setIdeals, Ideals::getId)),
    FLAW(false, slot(Flaw.class, Npc::getFlaw, Npc::setFlaw, Flaw::getId)),
    TALKING_STYLE(false, slot(TalkingStyle.class, Npc::getTalkingstyle, Npc::setTalkingstyle, TalkingStyle::getId)),
    ACCENT(false, slot(Betonung.class, Npc::getBetonung, Npc::setBetonung, Betonung::getId)),
    CLOTHING_QUALITY(false, slot(KleidungQuali.class, Npc::getKleidungQuali, Npc::setKleidungQuali,
            KleidungQuali::getId)),
    JACKETS(false, slot(Jackets.class, Npc::getJackets, Npc::setJackets, Jackets::getId)),
    TROUSERS(false, slot(Trousers.class, Npc::getTrousers, Npc::setTrousers, Trousers::getId)),
    JEWELLERY(false, slot(Jewellery.class, Npc::getJewellery, Npc::setJewellery, Jewellery::getId)),
    HAIRSTYLE(false, slot(Hairstyle.class, Npc::getHairstyle, Npc::setHairstyle, Hairstyle::getId)),
    HAIRCOLOR(false, slot(Haircolor.class, Npc::getHaircolor, Npc::setHaircolor, Haircolor::getId)),
    BEARDSTYLE(false, slot(Beardstyle.class, Npc::getBeardstyle, Npc::setBeardstyle, Beardstyle::getId));

    private final boolean required;
    private final Slot<?> slot;

    NpcAttribute(boolean required, Slot<?> slot) {
        this.required = required;
        this.slot = slot;
    }

    public boolean isRequired() {
        return required;
    }

    /** Id of the current value, or null. */
    public Integer currentId(Npc npc) {
        return slot.currentId(npc);
    }

    /** Sets the value with this id; null clears it. An unknown id: IllegalArgumentException (user input). */
    void assign(Npc npc, Integer valueId, EntityGatewayCatalog catalog) {
        slot.assign(npc, valueId, catalog);
    }

    /** Ids of all current values, by attribute name. Values that are not set are missing. */
    public static Map<String, Integer> currentIds(Npc npc) {
        final Map<String, Integer> ids = new LinkedHashMap<>();
        Arrays.stream(values()).forEach(attribute -> {
            final Integer id = attribute.currentId(npc);
            if (id != null) {
                ids.put(attribute.name(), id);
            }
        });
        return ids;
    }

    private static <T> Slot<T> slot(Class<T> type, Function<Npc, T> getter, BiConsumer<Npc, T> setter,
                                    ToIntFunction<T> id) {
        return new Slot<>(type, getter, setter, id);
    }

    private record Slot<T>(Class<T> type, Function<Npc, T> getter, BiConsumer<Npc, T> setter, ToIntFunction<T> id) {

        Integer currentId(Npc npc) {
            final T value = getter.apply(npc);
            return value == null ? null : id.applyAsInt(value);
        }

        void assign(Npc npc, Integer valueId, EntityGatewayCatalog catalog) {
            final T value = valueId == null ? null : catalog.<T, Integer>findById(type, valueId)
                    .orElseThrow(() -> new IllegalArgumentException("Wert nicht gefunden: " + valueId));
            setter.accept(npc, value);
        }
    }
}
