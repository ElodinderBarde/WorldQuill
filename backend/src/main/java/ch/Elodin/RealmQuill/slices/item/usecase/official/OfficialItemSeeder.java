package ch.Elodin.RealmQuill.slices.item.usecase.official;

import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalogSync;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalogSync.SyncResult;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialRulesSource;

import org.springframework.transaction.annotation.Transactional;

/** Brings the official items of the catalog (items) to the state of items.json. */
public class OfficialItemSeeder {

    static final String ITEMS = "items.json";

    private final OfficialRulesSource source;
    private final OfficialCatalogSync sync;
    private final OfficialItemCatalog catalog;

    public OfficialItemSeeder(OfficialRulesSource source, OfficialCatalogSync sync, OfficialItemCatalog catalog) {
        this.source = source;
        this.sync = sync;
        this.catalog = catalog;
    }

    @Transactional
    public SyncResult synchronize() {
        return sync.synchronize(source.load(ITEMS, ItemDefinition.class), catalog);
    }
}
