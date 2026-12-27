package ch.Elodin.RealmQuill.slices.rules.adapter.web;

import ch.Elodin.RealmQuill.slices.rules.adapter.mapper.OfficialRulesMapper;
import ch.Elodin.RealmQuill.slices.rules.usecase.OfficialRulesInteractor;
import ch.Elodin.RealmQuill.slices.rules.usecase.RuleAbilitySearch;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.RuleAbility;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.response.ClassFeatureDTO;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.response.FeatDTO;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.response.OriginDTO;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.response.SpellDTO;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.response.SpellSummaryDTO;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Official rules (German SRD 5.2.1, CC-BY-4.0). Readable for every signed-in user. */
@RestController
@RequestMapping("/api/rules")
public class OfficialRulesController {

    private final OfficialRulesInteractor interactor;
    private final OfficialRulesMapper mapper;
    private final RuleAbilitySearch abilitySearch;

    public OfficialRulesController(OfficialRulesInteractor interactor, OfficialRulesMapper mapper,
                                   RuleAbilitySearch abilitySearch) {
        this.interactor = interactor;
        this.mapper = mapper;
        this.abilitySearch = abilitySearch;
    }

    /**
     * Spells, class features and feats by name (German or English) as abilities of a character.
     * exact=true: only equal names (lookup of an imported name); otherwise names that contain q.
     */
    @GetMapping("/abilities")
    public List<RuleAbility> abilities(@RequestParam("q") String query,
                                       @RequestParam(value = "exact", defaultValue = "false") boolean exact) {
        return abilitySearch.search(query, exact);
    }

    /** Without the text: 339 spells with text are about 600 KB. */
    @GetMapping("/spells")
    public List<SpellSummaryDTO> spells() {
        return interactor.spells().stream().map(mapper::toSummary).toList();
    }

    @GetMapping("/spells/{id}")
    public SpellDTO spell(@PathVariable int id) {
        return mapper.toDTO(interactor.spell(id));
    }

    @GetMapping("/feats")
    public List<FeatDTO> feats() {
        return interactor.feats().stream().map(mapper::toDTO).toList();
    }

    @GetMapping("/class-features")
    public List<ClassFeatureDTO> classFeatures() {
        return interactor.classFeatures().stream().map(mapper::toDTO).toList();
    }

    @GetMapping("/origins")
    public List<OriginDTO> origins() {
        return interactor.origins().stream().map(mapper::toDTO).toList();
    }
}
