package ch.Elodin.RealmQuill.slices.layout.usecase;

import ch.Elodin.RealmQuill.slices.layout.entity.GridLayout;
import ch.Elodin.RealmQuill.slices.layout.entity.LayoutPage;

import java.util.Optional;

/** Layouts of the current user (tenant). */
public interface GridLayoutGateway {

    Optional<GridLayout> findByPage(LayoutPage page);

    GridLayout save(GridLayout layout);

    void delete(GridLayout layout);
}
