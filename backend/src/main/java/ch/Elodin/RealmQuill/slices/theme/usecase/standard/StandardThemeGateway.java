package ch.Elodin.RealmQuill.slices.theme.usecase.standard;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.theme.entity.StandardTheme;

import java.util.List;

public interface StandardThemeGateway extends EntityGateway<StandardTheme, Integer> {

    List<StandardTheme> findAllOrdered();

    /** Themes with a link to a background image but without a stored copy yet. */
    List<StandardTheme> findWithMissingBackground();
}
