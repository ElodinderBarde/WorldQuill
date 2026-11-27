package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesCategory;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.CategoryWriteDTO;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WorldNotesCategoryInteractor {

    private final WorldNotesCategoryGateway categoryGateway;
    private final CurrentUserGateway currentUserGateway;

    public WorldNotesCategoryInteractor(WorldNotesCategoryGateway categoryGateway,
                                        CurrentUserGateway currentUserGateway) {
        this.categoryGateway = categoryGateway;
        this.currentUserGateway = currentUserGateway;
    }

    public WorldNotesCategory create(CategoryWriteDTO request) {
        final WorldNotesCategory category = new WorldNotesCategory();
        category.setName(request.name());
        category.setUser(currentUserGateway.currentUser());
        categoryGateway.save(category);
        return category;
    }

    public WorldNotesCategory update(Long id, CategoryWriteDTO request) {
        final WorldNotesCategory category = findOwnCategory(id);
        if (request.name() != null) {
            category.setName(request.name());
        }
        categoryGateway.save(category);
        return category;
    }

    public void delete(Long id) {
        categoryGateway.delete(findOwnCategory(id));
    }

    public List<WorldNotesCategory> getAll() {
        return categoryGateway.findAllByUser(currentUserGateway.currentUser());
    }

    private WorldNotesCategory findOwnCategory(Long id) {
        return categoryGateway.findByIdAndUser(id, currentUserGateway.currentUser())
                .orElseThrow(() -> new NotFoundException(categoryGateway.entityName(), id));
    }
}
