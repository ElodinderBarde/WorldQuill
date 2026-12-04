package ch.Elodin.RealmQuill.slices.rules.usecase;

import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalogSync;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalogSync.SyncResult;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialRulesSource;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdClassFeature;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdFeat;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdOrigin;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdSpell;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.ClassFeatureDefinition;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.FeatDefinition;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.OriginDefinition;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.SpellDefinition;

import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.Map;

/** Brings the tables srd_spell, srd_feat, srd_class_feature and srd_origin to the state of resources/srd. */
public class OfficialRulesSeeder {

    static final String SPELLS = "spells.json";
    static final String FEATS = "feats.json";
    static final String CLASS_FEATURES = "class-features.json";
    static final String ORIGINS = "origins.json";
    private static final String CLASS_SEPARATOR = ",";

    private final OfficialRulesSource source;
    private final OfficialCatalogSync sync;
    private final OfficialRuleGateway<SrdSpell> spells;
    private final OfficialRuleGateway<SrdFeat> feats;
    private final OfficialRuleGateway<SrdClassFeature> classFeatures;
    private final OfficialRuleGateway<SrdOrigin> origins;

    public OfficialRulesSeeder(OfficialRulesSource source, OfficialCatalogSync sync, OfficialRuleGateway<SrdSpell> spells,
                               OfficialRuleGateway<SrdFeat> feats, OfficialRuleGateway<SrdClassFeature> classFeatures,
                               OfficialRuleGateway<SrdOrigin> origins) {
        this.source = source;
        this.sync = sync;
        this.spells = spells;
        this.feats = feats;
        this.classFeatures = classFeatures;
        this.origins = origins;
    }

    /** Result per file, for the log. */
    @Transactional
    public Map<String, SyncResult> synchronize() {
        final Map<String, SyncResult> results = new LinkedHashMap<>();
        results.put(SPELLS, sync.synchronize(source.load(SPELLS, SpellDefinition.class),
                new RuleCatalog<>(spells, SrdSpell::new, OfficialRulesSeeder::spellDetails)));
        results.put(FEATS, sync.synchronize(source.load(FEATS, FeatDefinition.class),
                new RuleCatalog<>(feats, SrdFeat::new, OfficialRulesSeeder::featDetails)));
        results.put(CLASS_FEATURES, sync.synchronize(source.load(CLASS_FEATURES, ClassFeatureDefinition.class),
                new RuleCatalog<>(classFeatures, SrdClassFeature::new, OfficialRulesSeeder::classFeatureDetails)));
        results.put(ORIGINS, sync.synchronize(source.load(ORIGINS, OriginDefinition.class),
                new RuleCatalog<>(origins, SrdOrigin::new, OfficialRulesSeeder::originDetails)));
        return results;
    }

    private static void spellDetails(SpellDefinition definition, SrdSpell spell) {
        spell.setLevel(definition.level());
        spell.setSchool(definition.school());
        spell.setClasses(String.join(CLASS_SEPARATOR, definition.classes()));
        spell.setHeader(definition.header());
        spell.setCastingTime(definition.castingTime());
        spell.setRange(definition.range());
        spell.setComponents(definition.components());
        spell.setDuration(definition.duration());
        spell.setConcentration(definition.concentration());
        spell.setRitual(definition.ritual());
    }

    private static void featDetails(FeatDefinition definition, SrdFeat feat) {
        feat.setCategory(definition.category());
        feat.setHeader(definition.header());
    }

    private static void classFeatureDetails(ClassFeatureDefinition definition, SrdClassFeature feature) {
        feature.setClassName(definition.className());
        feature.setSubclassDe(definition.subclassDe());
        feature.setSubclassEn(definition.subclassEn());
        feature.setLevel(definition.level());
    }

    private static void originDetails(OriginDefinition definition, SrdOrigin origin) {
        origin.setKind(definition.kind());
        origin.setFacts(definition.facts());
    }
}
