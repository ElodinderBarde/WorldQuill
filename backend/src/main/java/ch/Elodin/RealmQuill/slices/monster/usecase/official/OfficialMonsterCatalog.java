package ch.Elodin.RealmQuill.slices.monster.usecase.official;

import ch.Elodin.RealmQuill.core.entity.OfficialRules;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalog;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialEntry;
import ch.Elodin.RealmQuill.slices.monster.entity.ActionSection;
import ch.Elodin.RealmQuill.slices.monster.entity.Monster;
import ch.Elodin.RealmQuill.slices.monster.entity.MonsterAction;
import ch.Elodin.RealmQuill.slices.monster.entity.MonsterStatBlock;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterActionGateway;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterGateway;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterStatBlockGateway;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;

/** {@link OfficialCatalog} for monsters.json: one monster row, its stat block and its actions per entry. */
public class OfficialMonsterCatalog implements OfficialCatalog<MonsterDefinition, Monster> {

    private static final int YES = 1;
    private static final int NO = 0;
    private static final String CAMEL_BOUNDARY = "([a-z])([A-Z])";
    private static final String SNAKE_BOUNDARY = "$1_$2";

    private final MonsterGateway monsters;
    private final MonsterStatBlockGateway statBlocks;
    private final MonsterActionGateway actions;
    private final CreatureKeyword keywords;

    public OfficialMonsterCatalog(MonsterGateway monsters, MonsterStatBlockGateway statBlocks,
                                  MonsterActionGateway actions, CreatureKeyword keywords) {
        this.monsters = monsters;
        this.statBlocks = statBlocks;
        this.actions = actions;
        this.keywords = keywords;
    }

    @Override
    public List<Monster> stored() {
        return monsters.findOfficial();
    }

    @Override
    public String keyOf(Monster monster) {
        return monster.getSrdKey();
    }

    @Override
    public String hashOf(Monster monster) {
        return monster.getContentHash();
    }

    @Override
    public Monster create() {
        final Monster monster = new Monster();
        monster.setIsFavorite(NO);
        monster.setMonsterIndex(NO);
        return monster;
    }

    @Override
    public void write(OfficialEntry<MonsterDefinition> entry, Monster monster) {
        final MonsterDefinition definition = entry.content();
        monster.setSrdKey(entry.key());
        monster.setContentHash(entry.contentHash());
        monster.setMonsterName(definition.nameDe());
        monster.setNameEn(definition.nameEn());
        monster.setChallengeRating(definition.challengeRating());
        monster.setSourceBook(OfficialRules.SOURCE_NAME);
        monster.setPage1(definition.page());
        monster.setKeyword(keywords.of(definition.type()).orElse(null));
        monster.setIsShiftable(keywords.isShiftable(definition.type()) ? YES : NO);
        final int monsterId = monsters.save(monster).getId();
        statBlocks.save(statBlock(monsterId, definition));
        actions.deleteByMonsterId(monsterId);
        actions.saveAll(definition.actions().stream().map(action -> action(monsterId, action)).toList());
    }

    /** Rows of monsters that left the file stay: encounters and NPCs may refer to them. */
    @Override
    public void retire(Monster monster) {
        // Intentionally empty, see Javadoc. OfficialCatalogSync counts the row for the log.
    }

    private MonsterStatBlock statBlock(int monsterId, MonsterDefinition definition) {
        final MonsterStatBlock block = statBlocks.findById(monsterId).orElseGet(MonsterStatBlock::new);
        block.setMonsterId(monsterId);
        block.setCreatureType(definition.type());
        block.setArmorClass(definition.armorClass());
        block.setArmorClassText(definition.armorClassText());
        block.setHitPoints(definition.hitPoints());
        block.setHitPointsText(definition.hitPointsText());
        block.setInitiative(definition.initiative());
        block.setSpeed(definition.speed());
        block.setSkills(definition.skills());
        block.setResistances(definition.resistances());
        block.setVulnerabilities(definition.vulnerabilities());
        block.setImmunities(definition.immunities());
        block.setGear(definition.gear());
        block.setSenses(definition.senses());
        block.setLanguages(definition.languages());
        block.setChallengeText(definition.challengeText());
        block.setExperience(definition.experience());
        block.setAbilities(new LinkedHashMap<>(definition.abilities()));
        block.setSummoned(definition.summoned());
        return block;
    }

    private MonsterAction action(int monsterId, ActionDefinition definition) {
        final MonsterAction action = new MonsterAction();
        action.setMonsterId(monsterId);
        action.setSection(section(definition.section()));
        action.setPosition(definition.position());
        action.setName(definition.name());
        action.setDescription(definition.text());
        return action;
    }

    /** "bonusActions" of the file becomes BONUS_ACTIONS. */
    private ActionSection section(String fileKey) {
        return ActionSection.valueOf(fileKey.replaceAll(CAMEL_BOUNDARY, SNAKE_BOUNDARY).toUpperCase(Locale.ROOT));
    }
}
