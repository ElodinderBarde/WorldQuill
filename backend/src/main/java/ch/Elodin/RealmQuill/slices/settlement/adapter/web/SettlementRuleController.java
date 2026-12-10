package ch.Elodin.RealmQuill.slices.settlement.adapter.web;

import ch.Elodin.RealmQuill.slices.settlement.usecase.SettlementRuleInteractor;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.GeneratedNameDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.NameCheckDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.NameRequest;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.PlanRequest;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.RuleOptionsDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.SettlementPlanDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.SettlementRuleDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.SettlementRuleRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Rules of the settlement generator (docs/API.md, section "Siedlungsregeln"). */
@RestController
@RequestMapping("/api/settlement-rules")
public class SettlementRuleController {

    private final SettlementRuleInteractor rules;

    public SettlementRuleController(SettlementRuleInteractor rules) {
        this.rules = rules;
    }

    @GetMapping
    public List<SettlementRuleDTO> list() {
        return rules.list();
    }

    @PostMapping
    public SettlementRuleDTO create(@RequestBody SettlementRuleRequest request) {
        return rules.create(request);
    }

    /** 409 VERSION_CONFLICT when the version is stale. */
    @PutMapping("/{id}")
    public SettlementRuleDTO update(@PathVariable long id, @RequestBody SettlementRuleRequest request) {
        return rules.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        rules.delete(id);
        return ResponseEntity.noContent().build();
    }

    /** Values of the dropdowns: worlds, factions, place kinds, map types, shop types with positions, places. */
    @GetMapping("/options")
    public RuleOptionsDTO options() {
        return rules.options();
    }

    @PostMapping("/plan")
    public SettlementPlanDTO plan(@RequestBody PlanRequest request) {
        return rules.plan(request);
    }

    @PostMapping("/names")
    public GeneratedNameDTO generateName(@RequestBody NameRequest request) {
        return rules.generateName(request);
    }

    @GetMapping("/names/check")
    public NameCheckDTO checkName(@RequestParam(required = false) Long worldId, @RequestParam String name) {
        return rules.checkName(worldId, name);
    }
}
