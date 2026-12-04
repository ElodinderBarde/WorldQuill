package ch.Elodin.RealmQuill.slices.rules.adapter.mapper;

import ch.Elodin.RealmQuill.slices.rules.entity.SrdClassFeature;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdFeat;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdOrigin;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdSpell;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.response.ClassFeatureDTO;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.response.FeatDTO;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.response.OriginDTO;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.response.SpellDTO;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.response.SpellSummaryDTO;

import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class OfficialRulesMapper {

    private static final String CLASS_SEPARATOR = ",";

    public SpellSummaryDTO toSummary(SrdSpell spell) {
        return new SpellSummaryDTO(spell.getId(), spell.getNameDe(), spell.getNameEn(), spell.getLevel(),
                spell.getSchool(), classes(spell), spell.isConcentration(), spell.isRitual());
    }

    public SpellDTO toDTO(SrdSpell spell) {
        return new SpellDTO(spell.getId(), spell.getNameDe(), spell.getNameEn(), spell.getLevel(), spell.getSchool(),
                classes(spell), spell.getHeader(), spell.getCastingTime(), spell.getRange(), spell.getComponents(),
                spell.getDuration(), spell.isConcentration(), spell.isRitual(), spell.getDescription(), spell.getPage());
    }

    public FeatDTO toDTO(SrdFeat feat) {
        return new FeatDTO(feat.getId(), feat.getNameDe(), feat.getNameEn(), feat.getCategory(), feat.getHeader(),
                feat.getDescription(), feat.getPage());
    }

    public ClassFeatureDTO toDTO(SrdClassFeature feature) {
        return new ClassFeatureDTO(feature.getId(), feature.getNameDe(), feature.getNameEn(), feature.getClassName(),
                feature.getSubclassDe(), feature.getSubclassEn(), feature.getLevel(), feature.getDescription(),
                feature.getPage());
    }

    public OriginDTO toDTO(SrdOrigin origin) {
        return new OriginDTO(origin.getId(), origin.getNameDe(), origin.getNameEn(), origin.getKind(), origin.getFacts(),
                origin.getDescription(), origin.getPage());
    }

    private List<String> classes(SrdSpell spell) {
        return Arrays.asList(spell.getClasses().split(CLASS_SEPARATOR));
    }
}
