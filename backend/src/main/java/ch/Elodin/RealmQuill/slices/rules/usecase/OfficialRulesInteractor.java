package ch.Elodin.RealmQuill.slices.rules.usecase;

import ch.Elodin.RealmQuill.slices.rules.entity.OfficialRuleEntry;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdClassFeature;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdFeat;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdOrigin;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdSpell;

import java.text.Collator;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/** Read access to the official rules. Public content: every user sees all of it. */
public class OfficialRulesInteractor {

    private final OfficialRuleGateway<SrdSpell> spells;
    private final OfficialRuleGateway<SrdFeat> feats;
    private final OfficialRuleGateway<SrdClassFeature> classFeatures;
    private final OfficialRuleGateway<SrdOrigin> origins;
    private final Comparator<OfficialRuleEntry> byGermanName;

    public OfficialRulesInteractor(OfficialRuleGateway<SrdSpell> spells, OfficialRuleGateway<SrdFeat> feats,
                                   OfficialRuleGateway<SrdClassFeature> classFeatures,
                                   OfficialRuleGateway<SrdOrigin> origins) {
        this.spells = spells;
        this.feats = feats;
        this.classFeatures = classFeatures;
        this.origins = origins;
        // Collator: "Ä" sorts with "A", not after "Z".
        final Collator german = Collator.getInstance(Locale.GERMAN);
        this.byGermanName = Comparator.comparing(OfficialRuleEntry::getNameDe, german);
    }

    public List<SrdSpell> spells() {
        return sorted(spells.findAll());
    }

    public SrdSpell spell(int id) {
        return spells.getById(id);
    }

    public List<SrdFeat> feats() {
        return sorted(feats.findAll());
    }

    /** Ordered by class, subclass (class features first) and level, like in the book. */
    public List<SrdClassFeature> classFeatures() {
        return classFeatures.findAll().stream()
                .sorted(Comparator.comparing(SrdClassFeature::getClassName)
                        .thenComparing(feature -> feature.getSubclassDe() == null ? "" : feature.getSubclassDe())
                        .thenComparingInt(SrdClassFeature::getLevel)
                        .thenComparing(byGermanName))
                .toList();
    }

    public List<SrdOrigin> origins() {
        return sorted(origins.findAll());
    }

    private <E extends OfficialRuleEntry> List<E> sorted(List<E> entries) {
        return entries.stream().sorted(byGermanName).toList();
    }
}
