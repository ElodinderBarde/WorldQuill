package ch.Elodin.RealmQuill.slices.layout.usecase;

import ch.Elodin.RealmQuill.slices.layout.entity.GridLayout;
import ch.Elodin.RealmQuill.slices.layout.entity.GridPosition;
import ch.Elodin.RealmQuill.slices.layout.entity.LayoutPage;
import ch.Elodin.RealmQuill.slices.layout.usecase.model.GridLayoutDTO;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** The user arranges the grid of a page; the layout is stored per user in the database. */
public class GridLayoutInteractor {

    // A page has far fewer items; the limit protects the JSON column against absurd requests.
    static final int MAX_POSITIONS = 50;

    private final GridLayoutGateway gateway;
    private final Clock clock;

    public GridLayoutInteractor(GridLayoutGateway gateway, Clock clock) {
        this.gateway = gateway;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public GridLayoutDTO layout(LayoutPage page) {
        final List<GridPosition> positions = gateway.findByPage(page).map(GridLayout::getPositions).orElse(List.of());
        return new GridLayoutDTO(page.name(), positions);
    }

    @Transactional
    public GridLayoutDTO save(LayoutPage page, List<GridPosition> positions) {
        requireValid(page, positions);
        final GridLayout layout = gateway.findByPage(page).orElseGet(() -> new GridLayout(page));
        layout.setPositions(List.copyOf(positions));
        layout.setUpdatedAt(clock.instant());
        return new GridLayoutDTO(page.name(), gateway.save(layout).getPositions());
    }

    /** Back to the default layout of the page. */
    @Transactional
    public void reset(LayoutPage page) {
        gateway.findByPage(page).ifPresent(gateway::delete);
    }

    private static void requireValid(LayoutPage page, List<GridPosition> positions) {
        if (positions == null || positions.isEmpty() || positions.size() > MAX_POSITIONS) {
            throw new IllegalArgumentException("Ein Layout hat 1 bis " + MAX_POSITIONS + " Positionen.");
        }
        final Set<String> ids = new HashSet<>();
        for (final GridPosition position : positions) {
            if (position == null) {
                throw new IllegalArgumentException("Leere Position im Layout.");
            }
            position.requireValid(page.columns());
            if (!ids.add(position.id())) {
                throw new IllegalArgumentException("Doppelte Id im Layout: " + position.id());
            }
        }
    }
}
