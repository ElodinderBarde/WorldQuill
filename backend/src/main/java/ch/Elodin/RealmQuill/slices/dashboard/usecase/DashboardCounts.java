package ch.Elodin.RealmQuill.slices.dashboard.usecase;

import ch.Elodin.RealmQuill.slices.dashboard.entity.DashboardFigure;

import java.util.Map;

/** Counts the figures that the application knows from its data (DashboardFigure.isCounted). */
public interface DashboardCounts {

    /**
     * Counted figures of the user. campaignId null: all worlds. Figures without world (notes) ignore campaignId.
     * A figure without count has no entry.
     */
    Map<DashboardFigure, Long> counted(long ownerId, Integer campaignId);
}
