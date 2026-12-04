package ch.Elodin.RealmQuill.slices.catalog.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.catalog.entity.CatalogKind;
import ch.Elodin.RealmQuill.slices.catalog.entity.HiddenCatalogEntry;

import java.util.Optional;
import java.util.Set;

/** Hidden entries of the current user (the tenant restricts every query). */
public interface HiddenCatalogGateway extends EntityGateway<HiddenCatalogEntry, Long> {

    Set<Integer> findEntryIds(CatalogKind catalog);

    Optional<HiddenCatalogEntry> find(CatalogKind catalog, int entryId);
}
