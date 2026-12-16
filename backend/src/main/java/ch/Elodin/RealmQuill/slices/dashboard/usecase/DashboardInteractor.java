package ch.Elodin.RealmQuill.slices.dashboard.usecase;

import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.dashboard.entity.DashboardCounter;
import ch.Elodin.RealmQuill.slices.dashboard.entity.DashboardFigure;
import ch.Elodin.RealmQuill.slices.dashboard.usecase.model.FigureValue;

import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/**
 * Figures of the dashboard for one world or all worlds. A figure is its count from the data (where the application
 * counts it) plus the stored counters: manual figures, figures of the combat tracker and manual corrections.
 */
public class DashboardInteractor {

    /** One step of a correction is small; the limit stops absurd requests. */
    static final int MAX_DELTA = 10_000;

    private final DashboardCounterGateway counters;
    private final DashboardCounts counts;
    private final CurrentUserGateway currentUser;

    public DashboardInteractor(DashboardCounterGateway counters, DashboardCounts counts, CurrentUserGateway currentUser) {
        this.counters = counters;
        this.counts = counts;
        this.currentUser = currentUser;
    }

    /** All figures; campaignId null: over all worlds. */
    @Transactional(readOnly = true)
    public List<FigureValue> figures(Integer campaignId) {
        final Map<DashboardFigure, Long> counted = counts.counted(currentUser.currentUser().getId(), campaignId);
        final List<DashboardCounter> stored = counters.findAll();
        return Arrays.stream(DashboardFigure.values())
                .map(figure -> FigureValue.of(figure, counted.getOrDefault(figure, 0L), storedSum(stored, figure, campaignId)))
                .toList();
    }

    /**
     * Adds delta (also negative) to the stored part of the figure in the world. A figure with world needs a world;
     * a figure without world (notes) ignores campaignId. Returns the new value of the figure in this world.
     */
    @Transactional
    public FigureValue adjust(DashboardFigure figure, Integer campaignId, int delta) {
        if (figure == null) {
            throw new IllegalArgumentException("Die Kennzahl fehlt.");
        }
        if (delta == 0 || Math.abs(delta) > MAX_DELTA) {
            throw new IllegalArgumentException("Die Änderung muss zwischen 1 und " + MAX_DELTA + " liegen (auch negativ).");
        }
        final Integer world = figure.isPerWorld() ? campaignId : null;
        if (figure.isPerWorld() && world == null) {
            throw new IllegalArgumentException("Wähle zuerst eine Welt.");
        }
        final List<DashboardCounter> stored = counters.findAll();
        final DashboardCounter counter = find(stored, figure, world).orElseGet(() -> new DashboardCounter(world, figure));
        counter.add(delta);
        counters.save(counter);
        return figures(world).stream().filter(value -> value.figure() == figure).findFirst().orElseThrow();
    }

    // The value is the sum of all rows of the figure: an import may add a second row for the same world.
    private static long storedSum(List<DashboardCounter> stored, DashboardFigure figure, Integer campaignId) {
        return stored.stream()
                .filter(counter -> counter.getFigure() == figure)
                .filter(counter -> campaignId == null || !figure.isPerWorld() || campaignId.equals(counter.getCampaignId()))
                .mapToLong(DashboardCounter::getAmount)
                .sum();
    }

    private static Optional<DashboardCounter> find(List<DashboardCounter> stored, DashboardFigure figure, Integer campaignId) {
        return stored.stream()
                .filter(counter -> counter.getFigure() == figure && Objects.equals(counter.getCampaignId(), campaignId))
                .findFirst();
    }
}
