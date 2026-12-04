package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.monster.entity.OwnSourceBook;

import java.util.List;
import java.util.Optional;

public interface OwnSourceBookGateway extends EntityGateway<OwnSourceBook, Long> {

    /** The books of the current user, by name. */
    List<OwnSourceBook> findAllOrderedByName();

    /** The name is compared without case (collation of the column). */
    Optional<OwnSourceBook> findByName(String name);
}
