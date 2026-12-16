package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.lookup.SharedListVisibility;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.Stats;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Armor;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Background;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Beardstyle;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Betonung;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Dislikes;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.EnumClothes;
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
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.RaceAges;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.TalkingStyle;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Trousers;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGateway.NameKey;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.ClassGeneration;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.function.Predicate;

/**
 * Generates NPCs without saving them. Every value that the user has fixed stays; the generator fills the rest.
 * Random values fit the fixed ones: first and last name fit race and gender, clothes and hair fit the gender,
 * the subclass fits the class, the age lies between the adult age and the maximum age of the race.
 */
@Service
public class NpcGeneratorInteractor {

    private static final String MALE = "Male";

    private final EntityGatewayCatalog catalog;
    private final NpcGateway npcGateway;
    /** Share of the townsfolk with a class, in percent: most people of a town are no adventurers. */
    static final int CLASS_SHARE_OF_TOWNSFOLK = 20;

    private final RandomSelector randomSelector;
    private final AbilityScoreRoller abilityScoreRoller;
    private final SharedListVisibility sharedListVisibility;

    public NpcGeneratorInteractor(EntityGatewayCatalog catalog, NpcGateway npcGateway, RandomSelector randomSelector,
                                  AbilityScoreRoller abilityScoreRoller, SharedListVisibility sharedListVisibility) {
        this.catalog = catalog;
        this.npcGateway = npcGateway;
        this.randomSelector = randomSelector;
        this.abilityScoreRoller = abilityScoreRoller;
        this.sharedListVisibility = sharedListVisibility;
    }

    public NpcProfile generate(NpcWriteDTO fixedValues, ClassGeneration classGeneration) {
        return generate(fixedValues, candidatesWithout(Set.of()), null, classGeneration);
    }

    /**
     * One NPC per entry; the lookup tables are loaded only once. The names differ from the saved NPCs,
     * from each other and from reservedNames (for example the name of a source NPC that is not saved yet).
     */
    public List<NpcProfile> generateAll(List<NpcWriteDTO> fixedValuesPerNpc, Set<NameKey> reservedNames) {
        return generateAll(fixedValuesPerNpc, reservedNames, ClassGeneration.RANDOM);
    }

    /** As generateAll, with the class rule for NPCs without fixed class (SOMETIMES for townsfolk). */
    public List<NpcProfile> generateAll(List<NpcWriteDTO> fixedValuesPerNpc, Set<NameKey> reservedNames,
                                        ClassGeneration classGeneration) {
        final LookupCandidates candidates = candidatesWithout(reservedNames);
        return fixedValuesPerNpc.stream()
                .map(fixedValues -> generate(fixedValues, candidates, null, classGeneration))
                .toList();
    }

    /**
     * Relatives of a family: the family last name is preferred, not fixed. When the race has no free first name
     * left for it, a relative gets another last name of the race (e.g. married into the family) instead of an error.
     * A relative without any free name of the race is empty in the result.
     */
    public List<Optional<NpcProfile>> generateRelatives(List<NpcWriteDTO> fixedValuesPerNpc, Integer familyLastnameId,
                                                        Set<NameKey> reservedNames, ClassGeneration classGeneration) {
        final LookupCandidates candidates = candidatesWithout(reservedNames);
        final Lastname familyLastname = candidates.chosen(Lastname.class, familyLastnameId).orElse(null);
        return fixedValuesPerNpc.stream()
                .map(fixedValues -> generateIfNameLeft(fixedValues, candidates, familyLastname, classGeneration))
                .toList();
    }

    /** Empty when the race has no free name pair left: the family gets the other relatives, not an error. */
    private Optional<NpcProfile> generateIfNameLeft(NpcWriteDTO fixed, LookupCandidates candidates, Lastname familyLastname,
                                                    ClassGeneration classGeneration) {
        try {
            return Optional.of(generate(fixed, candidates, familyLastname, classGeneration));
        } catch (IllegalArgumentException noFreeName) {
            return Optional.empty();
        }
    }

    private LookupCandidates candidatesWithout(Set<NameKey> reservedNames) {
        final Set<NameKey> takenNames = new HashSet<>(npcGateway.findUsedNames());
        takenNames.addAll(reservedNames);
        return new LookupCandidates(catalog, sharedListVisibility, takenNames);
    }

    private NpcProfile generate(NpcWriteDTO fixed, LookupCandidates candidates, Lastname preferredLastname,
                                ClassGeneration classGeneration) {
        final Npc npc = new Npc();
        setIdentity(npc, fixed, candidates, preferredLastname);
        setClass(npc, fixed, candidates, classGeneration);
        setPersonality(npc, fixed, candidates);
        setAppearance(npc, fixed, candidates);
        npc.setLevel(candidates.chosen(Level.class, fixed.getLevelId())
                .orElseGet(() -> random(candidates, Level.class, any())));
        npc.setArmor_ID(optional(candidates, Armor.class, fixed.getArmorId(), any()));
        npc.setClan(candidates.chosen(Clan.class, fixed.getClanId()).orElse(null));
        npc.setClan_position(fixed.getClan_position());
        // The symbol marks NPCs on maps; only the user sets it.
        npc.setSymbol(fixed.getSymbol());
        return new NpcProfile(npc, abilityScores(fixed, npc));
    }

    /**
     * Race and gender follow a fixed name, because a name belongs to one race (a first name also to one gender).
     * Race and gender that are not fixed are tried in random order until a free name pair exists, so that a
     * race without (free) names does not stop the generator.
     */
    private void setIdentity(Npc npc, NpcWriteDTO fixed, LookupCandidates candidates, Lastname preferredLastname) {
        final Optional<Firstname> fixedFirstname = candidates.chosen(Firstname.class, fixed.getFirstnameId());
        final Optional<Lastname> fixedLastname = candidates.chosen(Lastname.class, fixed.getLastnameId());
        final Optional<Race> fixedRace = candidates.chosen(Race.class, fixed.getRaceId())
                .or(() -> fixedFirstname.map(Firstname::getRace))
                .or(() -> fixedLastname.map(Lastname::getRace));
        final Optional<Gender> fixedGender = candidates.chosen(Gender.class, fixed.getGenderId())
                .or(() -> fixedFirstname.map(Firstname::getGender));
        fixedRace.ifPresent(race -> {
            fixedFirstname.ifPresent(firstname -> requireMatch(sameRace(firstname.getRace(), race), "Vorname passt nicht zum Volk."));
            fixedLastname.ifPresent(lastname -> requireMatch(sameRace(lastname.getRace(), race), "Nachname passt nicht zum Volk."));
        });
        fixedGender.ifPresent(gender -> fixedFirstname.ifPresent(firstname ->
                requireMatch(sameGender(firstname.getGender(), gender), "Vorname passt nicht zum Geschlecht.")));

        String failure = null;
        for (final Race race : fixedRace.map(List::of).orElseGet(() -> shuffled(candidates.all(Race.class)))) {
            for (final Gender gender : fixedGender.map(List::of).orElseGet(() -> shuffled(candidates.all(Gender.class)))) {
                final List<Firstname> firstnames = fixedFirstname.map(List::of).orElseGet(() -> candidates.all(Firstname.class)
                        .stream()
                        .filter(firstname -> sameRace(firstname.getRace(), race) && sameGender(firstname.getGender(), gender))
                        .toList());
                final List<Lastname> lastnames = fixedLastname.map(List::of).orElseGet(() -> candidates.all(Lastname.class)
                        .stream().filter(lastname -> sameRace(lastname.getRace(), race)).toList());
                if (setFreeName(npc, firstnames, lastnames, preferredLastname, candidates)) {
                    npc.setRace(race);
                    npc.setGender(gender);
                    final RaceAges ages = RaceAges.of(race);
                    npc.setNpc_age(fixed.getNpc_age() != null ? fixed.getNpc_age()
                            : randomSelector.between(ages.adultAge(), ages.maxAge()));
                    return;
                }
                if (failure == null) {
                    failure = noFreeNameMessage(firstnames, lastnames);
                }
            }
        }
        throw new IllegalArgumentException(failure != null ? failure : noFreeNameMessage(List.of(), List.of()));
    }

    /** Free pair of first and last name; the preferred last name (family) is tried first. false = none free. */
    private boolean setFreeName(Npc npc, List<Firstname> firstnames, List<Lastname> lastnames, Lastname preferred,
                                LookupCandidates candidates) {
        final List<Lastname> untriedLastnames = new ArrayList<>(lastnames);
        while (!untriedLastnames.isEmpty()) {
            final Lastname lastname = preferred != null && untriedLastnames.contains(preferred)
                    ? preferred
                    : randomSelector.pickOne(untriedLastnames).orElseThrow();
            untriedLastnames.remove(lastname);
            final Optional<Firstname> firstname = randomSelector.pickOne(firstnames.stream()
                    .filter(candidate -> candidates.isFree(candidate, lastname))
                    .toList());
            if (firstname.isPresent()) {
                candidates.reserve(firstname.get(), lastname);
                npc.setFirstname(firstname.get());
                npc.setLastname(lastname);
                return true;
            }
        }
        return false;
    }

    /** The list in random order (each try of race and gender starts somewhere else). */
    private <T> List<T> shuffled(List<T> items) {
        final List<T> rest = new ArrayList<>(items);
        final List<T> result = new ArrayList<>(items.size());
        while (!rest.isEmpty()) {
            final T next = randomSelector.pickOne(rest).orElseThrow();
            rest.remove(next);
            result.add(next);
        }
        return result;
    }

    private String noFreeNameMessage(List<Firstname> firstnames, List<Lastname> lastnames) {
        if (firstnames.isEmpty() || lastnames.isEmpty()) {
            return "Keine passenden Vor- oder Nachnamen für Volk und Geschlecht. Bitte Vorlagen ergänzen.";
        }
        if (firstnames.size() == 1 && lastnames.size() == 1) {
            return "Ein NPC mit dem Namen " + firstnames.getFirst().getFirstname() + " "
                    + lastnames.getFirst().getLastname() + " existiert bereits.";
        }
        return "Alle passenden Namen sind vergeben. Bitte Vorlagen ergänzen oder weniger Familienmitglieder wählen.";
    }

    private void setClass(Npc npc, NpcWriteDTO fixed, LookupCandidates candidates, ClassGeneration classGeneration) {
        final boolean classIsFixed = fixed.getClassId() != null || fixed.getSubclassId() != null;
        if (!classIsFixed && (classGeneration == ClassGeneration.NONE
                || (classGeneration == ClassGeneration.SOMETIMES && !randomSelector.chance(CLASS_SHARE_OF_TOWNSFOLK)))) {
            return;
        }
        final Optional<Subclass> fixedSubclass = candidates.chosen(Subclass.class, fixed.getSubclassId());
        final NpcClass npcClass = candidates.chosen(NpcClass.class, fixed.getClassId())
                .or(() -> fixedSubclass.map(Subclass::getNpcClass))
                .orElseGet(() -> optional(candidates, NpcClass.class, null, any()));
        fixedSubclass.ifPresent(subclass -> requireMatch(sameClass(subclass.getNpcClass(), npcClass),
                "Subklasse passt nicht zur Klasse."));
        npc.setNpcClass(npcClass);
        npc.setSubclass(fixedSubclass.orElseGet(() -> npcClass == null ? null
                : optional(candidates, Subclass.class, null, subclass -> sameClass(subclass.getNpcClass(), npcClass))));
    }

    private void setPersonality(Npc npc, NpcWriteDTO fixed, LookupCandidates candidates) {
        npc.setBackground(optional(candidates, Background.class, fixed.getBackgroundId(), any()));
        npc.setPersonality(optional(candidates, Personality.class, fixed.getPersonalityId(), any()));
        npc.setOtherDescription(optional(candidates, OtherDescription.class, fixed.getOtherDescriptionId(), any()));
        npc.setLikes(optional(candidates, Likes.class, fixed.getLikesId(), any()));
        npc.setDislikes(optional(candidates, Dislikes.class, fixed.getDislikesId(), any()));
        npc.setIdeals(optional(candidates, Ideals.class, fixed.getIdealsId(), any()));
        npc.setFlaw(optional(candidates, Flaw.class, fixed.getFlawId(), any()));
        npc.setBetonung(optional(candidates, Betonung.class, fixed.getBetonungId(), any()));
        npc.setTalkingstyle(optional(candidates, TalkingStyle.class, fixed.getTalkingstyleId(), any()));
    }

    private void setAppearance(Npc npc, NpcWriteDTO fixed, LookupCandidates candidates) {
        final Gender gender = npc.getGender();
        npc.setKleidungQuali(optional(candidates, KleidungQuali.class, fixed.getKleidungQualiId(), any()));
        npc.setJackets(optional(candidates, Jackets.class, fixed.getJacketsId(),
                jacket -> fits(jacket.getGender(), gender)));
        npc.setTrousers(optional(candidates, Trousers.class, fixed.getTrousersId(),
                trousers -> fits(trousers.getGender(), gender)));
        npc.setJewellery(optional(candidates, Jewellery.class, fixed.getJewelleryId(), any()));
        npc.setHairstyle(optional(candidates, Hairstyle.class, fixed.getHairstyleId(),
                hairstyle -> fits(hairstyle.getGender(), gender)));
        npc.setHaircolor(optional(candidates, Haircolor.class, fixed.getHaircolorId(), any()));
        npc.setBeardstyle(fixed.getBeardstyleId() != null || isMale(gender)
                ? optional(candidates, Beardstyle.class, fixed.getBeardstyleId(), any())
                : null);
    }

    private Stats abilityScores(NpcWriteDTO fixed, Npc npc) {
        final Stats stats = new Stats();
        stats.setNpc(npc);
        stats.setStrength(fixedOrRolled(fixed.getStrength()));
        stats.setDexterity(fixedOrRolled(fixed.getDexterity()));
        stats.setConstitution(fixedOrRolled(fixed.getConstitution()));
        stats.setIntelligence(fixedOrRolled(fixed.getIntelligence()));
        stats.setWisdom(fixedOrRolled(fixed.getWisdom()));
        stats.setCharisma(fixedOrRolled(fixed.getCharisma()));
        return stats;
    }

    private int fixedOrRolled(Integer fixedScore) {
        return fixedScore != null ? fixedScore : abilityScoreRoller.roll();
    }

    /** Fixed entry, or a random entry that fits, or none when no entry fits. */
    private <T> T optional(LookupCandidates candidates, Class<T> type, Integer fixedId, Predicate<T> fits) {
        return candidates.chosen(type, fixedId)
                .or(() -> randomSelector.pickOne(candidates.all(type).stream().filter(fits).toList()))
                .orElse(null);
    }

    /** Random entry that fits; an NPC cannot be saved without it. */
    private <T> T random(LookupCandidates candidates, Class<T> type, Predicate<T> fits) {
        return randomSelector.pickOne(candidates.all(type).stream().filter(fits).toList())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Keine passenden Einträge für " + type.getSimpleName() + ". Bitte Vorlagen ergänzen."));
    }

    private static <T> Predicate<T> any() {
        return entry -> true;
    }

    private boolean sameRace(Race candidate, Race race) {
        return candidate != null && candidate.getId() == race.getId();
    }

    private boolean sameGender(Gender candidate, Gender gender) {
        return candidate != null && candidate.getId() == gender.getId();
    }

    private boolean sameClass(NpcClass candidate, NpcClass npcClass) {
        return candidate != null && npcClass != null && candidate.getId() == npcClass.getId();
    }

    private void requireMatch(boolean matches, String message) {
        if (!matches) {
            throw new IllegalArgumentException(message);
        }
    }

    /** Clothes and hair styles are male, female or unisex. Other genders may wear everything. */
    private boolean fits(EnumClothes cut, Gender gender) {
        if (cut == null || cut == EnumClothes.Unisex) {
            return true;
        }
        final boolean binaryGender = EnumClothes.Male.name().equals(gender.getGendername())
                || EnumClothes.Female.name().equals(gender.getGendername());
        return !binaryGender || cut.name().equals(gender.getGendername());
    }

    private boolean isMale(Gender gender) {
        return MALE.equals(gender.getGendername());
    }
}
