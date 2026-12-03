package ch.Elodin.RealmQuill.slices.combat.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.combat.entity.Encounter;
import ch.Elodin.RealmQuill.slices.combat.entity.EncounterCategory;
import ch.Elodin.RealmQuill.slices.combat.usecase.model.EncounterRequest;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Prepared encounters of the DM: list, create, change, remove. */
@Service
public class EncounterInteractor {

    static final int MAX_NAME_LENGTH = 80;

    private final EncounterGateway encounterGateway;
    private final EncounterCategoryGateway categoryGateway;
    private final EntityGatewayCatalog gatewayCatalog;
    private final EncounterWaveRules waveRules = new EncounterWaveRules();

    public EncounterInteractor(EncounterGateway encounterGateway, EncounterCategoryGateway categoryGateway,
                               EntityGatewayCatalog gatewayCatalog) {
        this.encounterGateway = encounterGateway;
        this.categoryGateway = categoryGateway;
        this.gatewayCatalog = gatewayCatalog;
    }

    @Transactional(readOnly = true)
    public List<Encounter> list() {
        return encounterGateway.findAllSorted();
    }

    @Transactional
    public Encounter create(EncounterRequest request) {
        final Encounter encounter = new Encounter();
        apply(encounter, request);
        return encounterGateway.save(encounter);
    }

    @Transactional
    public Encounter update(int encounterId, EncounterRequest request) {
        return encounterGateway.modify(encounterId, encounter -> apply(encounter, request));
    }

    @Transactional
    public void delete(int encounterId) {
        encounterGateway.delete(encounterGateway.getById(encounterId));
    }

    private void apply(Encounter encounter, EncounterRequest request) {
        encounter.setName(validName(request.name()));
        encounter.setWaves(waveRules.validWaves(request.waves()));
        encounter.setCategory(request.categoryId() == null ? null : categoryGateway.getById(request.categoryId()));
        encounter.setQuest(request.questId() == null ? null
                : gatewayCatalog.<Quest, Integer>gatewayFor(Quest.class).getById(request.questId()));
    }

    static String validName(String name) {
        final String trimmed = name == null ? "" : name.trim();
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("Die Begegnung braucht einen Namen.");
        }
        if (trimmed.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name ist laenger als " + MAX_NAME_LENGTH + " Zeichen.");
        }
        return trimmed;
    }
}
