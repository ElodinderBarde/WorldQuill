package ch.Elodin.RealmQuill.slices.rules.framework.config;

import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalogSync;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialRulesSource;
import ch.Elodin.RealmQuill.slices.rules.adapter.persistence.JpaOfficialRuleGateway;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdClassFeature;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdFeat;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdOrigin;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdSpell;
import ch.Elodin.RealmQuill.slices.rules.framework.persistence.SrdClassFeatureRepository;
import ch.Elodin.RealmQuill.slices.rules.framework.persistence.SrdFeatRepository;
import ch.Elodin.RealmQuill.slices.rules.framework.persistence.SrdOriginRepository;
import ch.Elodin.RealmQuill.slices.rules.framework.persistence.SrdSpellRepository;
import ch.Elodin.RealmQuill.slices.rules.usecase.OfficialRuleGateway;
import ch.Elodin.RealmQuill.slices.rules.usecase.OfficialRulesInteractor;
import ch.Elodin.RealmQuill.slices.rules.usecase.OfficialRulesSeeder;
import ch.Elodin.RealmQuill.slices.rules.usecase.RuleAbilitySearch;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Wiring of the rules slice (official rules: spells, feats, class features, origins). */
@Configuration
public class RulesConfig {

    @Bean
    public OfficialCatalogSync officialCatalogSync() {
        return new OfficialCatalogSync();
    }

    @Bean
    public OfficialRuleGateway<SrdSpell> srdSpellGateway(SrdSpellRepository repository) {
        return new JpaOfficialRuleGateway<>(repository, SrdSpell.class);
    }

    @Bean
    public OfficialRuleGateway<SrdFeat> srdFeatGateway(SrdFeatRepository repository) {
        return new JpaOfficialRuleGateway<>(repository, SrdFeat.class);
    }

    @Bean
    public OfficialRuleGateway<SrdClassFeature> srdClassFeatureGateway(SrdClassFeatureRepository repository) {
        return new JpaOfficialRuleGateway<>(repository, SrdClassFeature.class);
    }

    @Bean
    public OfficialRuleGateway<SrdOrigin> srdOriginGateway(SrdOriginRepository repository) {
        return new JpaOfficialRuleGateway<>(repository, SrdOrigin.class);
    }

    @Bean
    public OfficialRulesSeeder officialRulesSeeder(OfficialRulesSource source, OfficialCatalogSync sync,
                                                   OfficialRuleGateway<SrdSpell> spells,
                                                   OfficialRuleGateway<SrdFeat> feats,
                                                   OfficialRuleGateway<SrdClassFeature> classFeatures,
                                                   OfficialRuleGateway<SrdOrigin> origins) {
        return new OfficialRulesSeeder(source, sync, spells, feats, classFeatures, origins);
    }

    @Bean
    public OfficialRulesInteractor officialRulesInteractor(OfficialRuleGateway<SrdSpell> spells,
                                                           OfficialRuleGateway<SrdFeat> feats,
                                                           OfficialRuleGateway<SrdClassFeature> classFeatures,
                                                           OfficialRuleGateway<SrdOrigin> origins) {
        return new OfficialRulesInteractor(spells, feats, classFeatures, origins);
    }

    @Bean
    public RuleAbilitySearch ruleAbilitySearch(OfficialRulesInteractor rules) {
        return new RuleAbilitySearch(rules);
    }
}
