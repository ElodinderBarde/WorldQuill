package ch.Elodin.RealmQuill.slices.layout.usecase.model;

import ch.Elodin.RealmQuill.slices.layout.entity.GridPosition;

import java.util.List;

/** positions empty = the page uses its default layout. */
public record GridLayoutDTO(String page, List<GridPosition> positions) {
}
