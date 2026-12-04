package ch.Elodin.RealmQuill.slices.catalog.framework.persistence;

import ch.Elodin.RealmQuill.slices.catalog.entity.CatalogKind;
import ch.Elodin.RealmQuill.slices.catalog.entity.HiddenCatalogEntry;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface HiddenCatalogEntryRepository extends JpaRepository<HiddenCatalogEntry, Long> {

    @Query("select entry.entryId from HiddenCatalogEntry entry where entry.catalog = :catalog")
    List<Integer> findEntryIdsByCatalog(@Param("catalog") CatalogKind catalog);

    Optional<HiddenCatalogEntry> findByCatalogAndEntryId(CatalogKind catalog, int entryId);
}
