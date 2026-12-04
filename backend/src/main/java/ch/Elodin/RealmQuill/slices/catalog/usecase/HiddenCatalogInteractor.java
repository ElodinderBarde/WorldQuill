package ch.Elodin.RealmQuill.slices.catalog.usecase;

import ch.Elodin.RealmQuill.slices.catalog.entity.CatalogKind;
import ch.Elodin.RealmQuill.slices.catalog.entity.HiddenCatalogEntry;
import ch.Elodin.RealmQuill.slices.catalog.usecase.model.CatalogListing;

import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.function.ToIntFunction;

/**
 * Each user hides monsters and items of the shared catalog for himself. The catalog slices check first that the
 * entry exists and that the user may see it; this class only keeps the hidden ids.
 */
public class HiddenCatalogInteractor {

    private final HiddenCatalogGateway gateway;

    public HiddenCatalogInteractor(HiddenCatalogGateway gateway) {
        this.gateway = gateway;
    }

    /** The entries without the hidden ones (for pickers: combat, inventory, shop). */
    public <T> List<T> shown(CatalogKind catalog, List<T> entries, ToIntFunction<T> idOf) {
        final Set<Integer> hidden = gateway.findEntryIds(catalog);
        return entries.stream().filter(entry -> !hidden.contains(idOf.applyAsInt(entry))).toList();
    }

    /** All entries with the hidden ids (for the boards, where the user shows hidden entries again). */
    public <T> CatalogListing<T> listing(CatalogKind catalog, List<T> entries) {
        return new CatalogListing<>(entries, gateway.findEntryIds(catalog));
    }

    @Transactional
    public void setHidden(CatalogKind catalog, int entryId, boolean hidden) {
        final Optional<HiddenCatalogEntry> existing = gateway.find(catalog, entryId);
        if (hidden && existing.isEmpty()) {
            gateway.save(new HiddenCatalogEntry(catalog, entryId));
        }
        if (!hidden) {
            existing.ifPresent(gateway::delete);
        }
    }
}
