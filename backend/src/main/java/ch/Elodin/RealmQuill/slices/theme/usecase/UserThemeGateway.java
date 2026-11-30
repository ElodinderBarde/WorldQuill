package ch.Elodin.RealmQuill.slices.theme.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.theme.entity.UserTheme;

import java.util.List;
import java.util.Optional;

public interface UserThemeGateway extends EntityGateway<UserTheme, Long> {

    List<UserTheme> findAllOrderedByName();

    Optional<UserTheme> findByName(String name);
}
