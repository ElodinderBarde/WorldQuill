package ch.Elodin.RealmQuill.slices.combat.usecase;

import ch.Elodin.RealmQuill.slices.combat.entity.EncounterCategory;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Categories of the encounters. Deleting a category keeps its encounters (without category). */
@Service
public class EncounterCategoryInteractor {

    static final int MAX_NAME_LENGTH = 60;

    private final EncounterCategoryGateway gateway;

    public EncounterCategoryInteractor(EncounterCategoryGateway gateway) {
        this.gateway = gateway;
    }

    @Transactional(readOnly = true)
    public List<EncounterCategory> list() {
        return gateway.findAllSorted();
    }

    @Transactional
    public EncounterCategory create(String name) {
        final EncounterCategory category = new EncounterCategory();
        rename(category, name);
        return gateway.save(category);
    }

    @Transactional
    public EncounterCategory rename(int categoryId, String name) {
        return gateway.modify(categoryId, category -> rename(category, name));
    }

    @Transactional
    public void delete(int categoryId) {
        gateway.delete(gateway.getById(categoryId));
    }

    private void rename(EncounterCategory category, String name) {
        final String valid = validName(name);
        gateway.findByName(valid)
                .filter(other -> other.getId() != category.getId())
                .ifPresent(other -> {
                    throw new IllegalArgumentException("Die Kategorie \"" + valid + "\" gibt es schon.");
                });
        category.setName(valid);
    }

    static String validName(String name) {
        final String trimmed = name == null ? "" : name.trim();
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("Die Kategorie braucht einen Namen.");
        }
        if (trimmed.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name ist laenger als " + MAX_NAME_LENGTH + " Zeichen.");
        }
        return trimmed;
    }
}
