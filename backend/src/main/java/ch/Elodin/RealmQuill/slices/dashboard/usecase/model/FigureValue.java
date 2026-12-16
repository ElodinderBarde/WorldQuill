package ch.Elodin.RealmQuill.slices.dashboard.usecase.model;

import ch.Elodin.RealmQuill.slices.dashboard.entity.DashboardFigure;

/**
 * One figure of the dashboard: counted by the application, stored (manual, combat tracker, corrections) and the total.
 *
 * @param perWorld false: the figure is always over all worlds (notes)
 * @param counted  true: "counted" comes from the data, "stored" corrects it
 */
public record FigureValue(DashboardFigure figure, long countedValue, long storedValue, long total,
                          boolean perWorld, boolean counted) {

    public static FigureValue of(DashboardFigure figure, long countedValue, long storedValue) {
        return new FigureValue(figure, countedValue, storedValue, countedValue + storedValue, figure.isPerWorld(),
                figure.isCounted());
    }
}
