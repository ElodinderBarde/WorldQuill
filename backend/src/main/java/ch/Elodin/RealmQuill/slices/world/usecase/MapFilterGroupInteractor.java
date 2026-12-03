package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.MapFilterGroup;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapFilterGroupRequest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

/** Filter groups of the map of the current user: list, create, change, remove. */
@Service
public class MapFilterGroupInteractor {

    static final int MAX_NAME_LENGTH = 40;
    static final int MAX_FLAGS = 60;

    private final MapFilterGroupGateway gateway;

    public MapFilterGroupInteractor(MapFilterGroupGateway gateway) {
        this.gateway = gateway;
    }

    @Transactional(readOnly = true)
    public List<MapFilterGroup> list() {
        return gateway.findAllSorted();
    }

    @Transactional
    public MapFilterGroup create(MapFilterGroupRequest request) {
        final MapFilterGroup group = new MapFilterGroup();
        apply(group, request);
        return gateway.save(group);
    }

    @Transactional
    public MapFilterGroup update(int groupId, MapFilterGroupRequest request) {
        return gateway.modify(groupId, group -> apply(group, request));
    }

    @Transactional
    public void delete(int groupId) {
        gateway.delete(gateway.getById(groupId));
    }

    private void apply(MapFilterGroup group, MapFilterGroupRequest request) {
        final String name = validName(request.name());
        gateway.findByName(name)
                .filter(other -> other.getId() != group.getId())
                .ifPresent(other -> {
                    throw new IllegalArgumentException("Eine Filtergruppe mit dem Namen \"" + name + "\" gibt es schon.");
                });
        group.setName(name);
        group.setFlags(validFlags(request.flags()));
    }

    static String validName(String name) {
        final String trimmed = name == null ? "" : name.trim();
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("Die Filtergruppe braucht einen Namen.");
        }
        if (trimmed.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name ist laenger als " + MAX_NAME_LENGTH + " Zeichen.");
        }
        return trimmed;
    }

    /** Same form as the flag of a marker; doubles go away, the order of the first use stays. */
    static List<String> validFlags(List<String> flags) {
        if (flags == null || flags.isEmpty()) {
            throw new IllegalArgumentException("Die Filtergruppe braucht mindestens ein Symbol.");
        }
        final List<String> valid = flags.stream()
                .map(MapMarkerInteractor::validFlag)
                .filter(Objects::nonNull)
                .distinct()
                .toList();
        if (valid.isEmpty() || valid.size() > MAX_FLAGS) {
            throw new IllegalArgumentException("Eine Filtergruppe hat 1 bis " + MAX_FLAGS + " Symbole.");
        }
        return valid;
    }
}
