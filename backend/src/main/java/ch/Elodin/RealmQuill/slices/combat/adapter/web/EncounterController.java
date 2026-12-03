package ch.Elodin.RealmQuill.slices.combat.adapter.web;

import ch.Elodin.RealmQuill.slices.combat.entity.Encounter;
import ch.Elodin.RealmQuill.slices.combat.entity.EncounterCategory;
import ch.Elodin.RealmQuill.slices.combat.usecase.EncounterCategoryInteractor;
import ch.Elodin.RealmQuill.slices.combat.usecase.EncounterInteractor;
import ch.Elodin.RealmQuill.slices.combat.usecase.model.EncounterCategoryDTO;
import ch.Elodin.RealmQuill.slices.combat.usecase.model.EncounterDTO;
import ch.Elodin.RealmQuill.slices.combat.usecase.model.EncounterRequest;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Prepared encounters and their categories (combat mode). */
@RestController
@RequestMapping("/api")
public class EncounterController {

    /** Body of POST and PUT of a category. */
    public record CategoryRequest(String name) {
    }

    private final EncounterInteractor encounters;
    private final EncounterCategoryInteractor categories;

    public EncounterController(EncounterInteractor encounters, EncounterCategoryInteractor categories) {
        this.encounters = encounters;
        this.categories = categories;
    }

    @GetMapping("/encounters")
    public List<EncounterDTO> list() {
        return encounters.list().stream().map(EncounterController::toDto).toList();
    }

    @PostMapping("/encounters")
    public EncounterDTO create(@RequestBody EncounterRequest request) {
        return toDto(encounters.create(request));
    }

    @PutMapping("/encounters/{encounterId}")
    public EncounterDTO update(@PathVariable int encounterId, @RequestBody EncounterRequest request) {
        return toDto(encounters.update(encounterId, request));
    }

    @DeleteMapping("/encounters/{encounterId}")
    public ResponseEntity<Void> delete(@PathVariable int encounterId) {
        encounters.delete(encounterId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/encounter-categories")
    public List<EncounterCategoryDTO> listCategories() {
        return categories.list().stream().map(EncounterController::toDto).toList();
    }

    @PostMapping("/encounter-categories")
    public EncounterCategoryDTO createCategory(@RequestBody CategoryRequest request) {
        return toDto(categories.create(request.name()));
    }

    @PutMapping("/encounter-categories/{categoryId}")
    public EncounterCategoryDTO renameCategory(@PathVariable int categoryId, @RequestBody CategoryRequest request) {
        return toDto(categories.rename(categoryId, request.name()));
    }

    /** The encounters of the category stay, without category. */
    @DeleteMapping("/encounter-categories/{categoryId}")
    public ResponseEntity<Void> deleteCategory(@PathVariable int categoryId) {
        categories.delete(categoryId);
        return ResponseEntity.noContent().build();
    }

    private static EncounterDTO toDto(Encounter encounter) {
        return new EncounterDTO(encounter.getId(), encounter.getName(),
                encounter.getCategory() == null ? null : encounter.getCategory().getId(),
                encounter.getCategory() == null ? null : encounter.getCategory().getName(),
                encounter.getQuest() == null ? null : encounter.getQuest().getQuestID(),
                encounter.getQuest() == null ? null : encounter.getQuest().getQuestName(),
                encounter.getWaves());
    }

    private static EncounterCategoryDTO toDto(EncounterCategory category) {
        return new EncounterCategoryDTO(category.getId(), category.getName());
    }
}
