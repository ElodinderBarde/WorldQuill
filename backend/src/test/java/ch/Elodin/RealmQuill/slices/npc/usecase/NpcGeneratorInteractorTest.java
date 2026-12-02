package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Beardstyle;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.EnumClothes;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Firstname;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Gender;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Jackets;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Lastname;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Level;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.ClassGeneration;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.ToIntFunction;
import java.util.random.RandomGenerator;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class NpcGeneratorInteractorTest {

    private static final int FIXED_AGE = 123;
    private static final int FIXED_STRENGTH = 17;
    private static final int ROLLED_SCORE = 3;

    /** "Random" always takes the first candidate and the lowest number, so every result is predictable. */
    private static final class FirstChoiceGenerator implements RandomGenerator {

        @Override
        public long nextLong() {
            return 0;
        }

        @Override
        public int nextInt(int bound) {
            return 0;
        }
    }

    /** Lookup tables in memory. */
    private static final class InMemoryCatalog implements EntityGatewayCatalog {

        private final Map<Class<?>, EntityGateway<?, ?>> gateways = new HashMap<>();

        <T> InMemoryCatalog with(Class<T> type, ToIntFunction<T> id, List<T> rows) {
            gateways.put(type, new EntityGateway<T, Integer>() {
                @Override public List<T> findAll() { return rows; }
                @Override public Optional<T> findById(Integer key) {
                    return rows.stream().filter(row -> id.applyAsInt(row) == key).findFirst();
                }
                @Override public T save(T entity) { return entity; }
                @Override public void delete(T entity) { }
                @Override public void deleteById(Integer key) { }
                @Override public String entityName() { return type.getSimpleName(); }
            });
            return this;
        }

        @Override
        @SuppressWarnings("unchecked")
        public <T, ID> EntityGateway<T, ID> gatewayFor(Class<T> entityType) {
            return (EntityGateway<T, ID>) gateways.computeIfAbsent(entityType,
                    type -> new InMemoryCatalog().with(entityType, row -> 0, List.of()).gateways.get(entityType));
        }
    }

    private final Race human = race(1, "Mensch");
    private final Race elf = race(2, "Elf");
    private final Gender male = gender(1, "Male");
    private final Gender female = gender(2, "Female");
    private final Firstname maleHuman = firstname(1, "Bran", human, male);
    private final Firstname femaleElf = firstname(2, "Lira", elf, female);
    private final Firstname secondFemaleElf = firstname(5, "Nai", elf, female);
    private final Lastname humanName = lastname(1, "Stein", human);
    private final Lastname elfName = lastname(2, "Laubwind", elf);
    private final NpcClass fighter = npcClass(1, "Kämpfer");
    private final NpcClass wizard = npcClass(2, "Magier");

    private final InMemoryCatalog catalog = new InMemoryCatalog()
            .with(Race.class, Race::getId, List.of(human, elf))
            .with(Gender.class, Gender::getId, List.of(male, female))
            .with(Firstname.class, Firstname::getId, List.of(maleHuman, femaleElf, secondFemaleElf))
            .with(Lastname.class, Lastname::getId, List.of(humanName, elfName))
            .with(Level.class, Level::getId, List.of(level()))
            .with(NpcClass.class, NpcClass::getId, List.of(fighter, wizard))
            .with(Jackets.class, Jackets::getId, List.of(jacket(1, EnumClothes.Male), jacket(2, EnumClothes.Female)))
            .with(Beardstyle.class, Beardstyle::getId, List.of(beard()));

    private final Set<NpcGateway.NameKey> usedNames = new HashSet<>();
    private final NpcGateway npcGateway = mock(NpcGateway.class);
    private final RandomSelector randomSelector = new RandomSelector(new FirstChoiceGenerator());
    private final NpcGeneratorInteractor generator =
            new NpcGeneratorInteractor(catalog, npcGateway, randomSelector, new AbilityScoreRoller(randomSelector));

    @BeforeEach
    void setUp() {
        when(npcGateway.findUsedNames()).thenReturn(usedNames);
    }

    @Test
    void takenName_isSkipped() {
        usedNames.add(new NpcGateway.NameKey(femaleElf.getId(), elfName.getId()));

        assertEquals(secondFemaleElf, generator.generate(femaleElfValues(), ClassGeneration.RANDOM).npc().getFirstname());
    }

    @Test
    void namesInOneCall_differ_andReservedNamesStayFree() {
        final List<NpcProfile> profiles = generator.generateAll(List.of(femaleElfValues(), femaleElfValues()), Set.of());

        assertEquals(femaleElf, profiles.get(0).npc().getFirstname());
        assertEquals(secondFemaleElf, profiles.get(1).npc().getFirstname());
        assertThrows(IllegalArgumentException.class, () -> generator.generateAll(List.of(femaleElfValues()),
                Set.of(new NpcGateway.NameKey(femaleElf.getId(), elfName.getId()),
                        new NpcGateway.NameKey(secondFemaleElf.getId(), elfName.getId()))));
    }

    @Test
    void raceWithoutFreeName_isNotChosen_whenRaceIsOpen() {
        usedNames.add(new NpcGateway.NameKey(maleHuman.getId(), humanName.getId()));

        assertEquals(elf, generator.generate(new NpcWriteDTO(), ClassGeneration.RANDOM).npc().getRace());
    }

    @Test
    void relatives_preferFamilyName_andAreLeftOutWhenNoNameIsFree() {
        final NpcWriteDTO elfRelative = new NpcWriteDTO();
        elfRelative.setRaceId(elf.getId());

        final List<java.util.Optional<NpcProfile>> relatives = generator.generateRelatives(
                List.of(elfRelative, elfRelative, elfRelative), elfName.getId(), Set.of(), ClassGeneration.RANDOM);

        assertEquals(elfName, relatives.get(0).orElseThrow().npc().getLastname());
        assertEquals(elfName, relatives.get(1).orElseThrow().npc().getLastname());
        assertTrue(relatives.get(2).isEmpty());
    }

    @Test
    void fixedValues_stay_andTheRestIsGenerated() {
        final NpcWriteDTO fixed = new NpcWriteDTO();
        fixed.setRaceId(elf.getId());
        fixed.setGenderId(female.getId());
        fixed.setNpc_age(FIXED_AGE);
        fixed.setStrength(FIXED_STRENGTH);
        fixed.setClan_position("Wache");

        final NpcProfile profile = generator.generate(fixed, ClassGeneration.RANDOM);

        assertEquals(elf, profile.npc().getRace());
        assertEquals(female, profile.npc().getGender());
        assertEquals(FIXED_AGE, profile.npc().getNpc_age());
        assertEquals(FIXED_STRENGTH, profile.stats().getStrength());
        assertEquals(ROLLED_SCORE, profile.stats().getDexterity());
        assertEquals("Wache", profile.npc().getClan_position());
        assertEquals(femaleElf, profile.npc().getFirstname());
        assertEquals(elfName, profile.npc().getLastname());
    }

    @Test
    void fixedFirstname_determinesRaceAndGender() {
        final NpcWriteDTO fixed = new NpcWriteDTO();
        fixed.setFirstnameId(femaleElf.getId());

        final NpcProfile profile = generator.generate(fixed, ClassGeneration.RANDOM);

        assertEquals(elf, profile.npc().getRace());
        assertEquals(female, profile.npc().getGender());
        assertEquals(elfName, profile.npc().getLastname());
    }

    @Test
    void clothesFitTheGender_andOnlyMaleNpcsGetABeard() {
        final NpcWriteDTO fixed = new NpcWriteDTO();
        fixed.setGenderId(female.getId());
        fixed.setRaceId(elf.getId());

        final NpcProfile profile = generator.generate(fixed, ClassGeneration.RANDOM);

        assertEquals(EnumClothes.Female, profile.npc().getJackets().getGender());
        assertNull(profile.npc().getBeardstyle());
    }

    @Test
    void ageWithoutFixedValue_isAtLeastTheAdultAgeOfTheRace() {
        final NpcProfile profile = generator.generate(new NpcWriteDTO(), ClassGeneration.RANDOM);

        assertTrue(profile.npc().getNpc_age() >= human.getAdultAge());
    }

    @Test
    void fixedFirstnameOfAnotherRace_isRejected() {
        final NpcWriteDTO fixed = new NpcWriteDTO();
        fixed.setFirstnameId(maleHuman.getId());
        fixed.setRaceId(elf.getId());

        assertThrows(IllegalArgumentException.class, () -> generator.generate(fixed, ClassGeneration.RANDOM));
    }

    @Test
    void unknownFixedId_isRejected() {
        final NpcWriteDTO fixed = new NpcWriteDTO();
        fixed.setRaceId(99);

        assertThrows(IllegalArgumentException.class, () -> generator.generate(fixed, ClassGeneration.RANDOM));
    }

    @Test
    void randomClassGeneration_givesAClass() {
        assertNotNull(generator.generate(new NpcWriteDTO(), ClassGeneration.RANDOM).npc().getNpcClass());
    }

    @Test
    void noClassGeneration_givesNoClass() {
        final NpcProfile profile = generator.generate(new NpcWriteDTO(), ClassGeneration.NONE);

        assertNull(profile.npc().getNpcClass());
        assertNull(profile.npc().getSubclass());
    }

    @Test
    void fixedClass_staysWithoutClassGeneration() {
        final NpcWriteDTO fixed = new NpcWriteDTO();
        fixed.setClassId(wizard.getId());

        assertEquals(wizard, generator.generate(fixed, ClassGeneration.NONE).npc().getNpcClass());
    }

    @Test
    void relativesWithoutClassGeneration_getNoClass() {
        final NpcWriteDTO elfRelative = new NpcWriteDTO();
        elfRelative.setRaceId(elf.getId());

        final List<Optional<NpcProfile>> relatives = generator.generateRelatives(
                List.of(elfRelative), elfName.getId(), Set.of(), ClassGeneration.NONE);

        assertNull(relatives.getFirst().orElseThrow().npc().getNpcClass());
    }

    private NpcWriteDTO femaleElfValues() {
        final NpcWriteDTO fixed = new NpcWriteDTO();
        fixed.setRaceId(elf.getId());
        fixed.setGenderId(female.getId());
        return fixed;
    }

    private static Race race(int id, String name) {
        final Race race = new Race();
        race.setId(id);
        race.setRacename(name);
        race.setAdultAge(18);
        race.setMaxAge(90);
        return race;
    }

    private static Gender gender(int id, String name) {
        final Gender gender = new Gender();
        gender.setId(id);
        gender.setGendername(name);
        return gender;
    }

    private static Firstname firstname(int id, String name, Race race, Gender gender) {
        final Firstname firstname = new Firstname();
        firstname.setId(id);
        firstname.setFirstname(name);
        firstname.setRace(race);
        firstname.setGender(gender);
        return firstname;
    }

    private static Lastname lastname(int id, String name, Race race) {
        final Lastname lastname = new Lastname();
        lastname.setId(id);
        lastname.setLastname(name);
        lastname.setRace(race);
        return lastname;
    }

    private static NpcClass npcClass(int id, String name) {
        final NpcClass npcClass = new NpcClass();
        npcClass.setId(id);
        npcClass.setClassname(name);
        return npcClass;
    }

    private static Level level() {
        final Level level = new Level();
        level.setId(1);
        level.setLvl(1);
        return level;
    }

    private static Jackets jacket(int id, EnumClothes cut) {
        final Jackets jacket = new Jackets();
        jacket.setId(id);
        jacket.setName("Wams " + id);
        jacket.setGender(cut);
        return jacket;
    }

    private static Beardstyle beard() {
        final Beardstyle beard = new Beardstyle();
        beard.setId(1);
        beard.setName("Vollbart");
        return beard;
    }
}
