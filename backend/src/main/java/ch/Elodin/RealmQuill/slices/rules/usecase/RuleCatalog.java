package ch.Elodin.RealmQuill.slices.rules.usecase;

import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalog;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialEntry;
import ch.Elodin.RealmQuill.slices.rules.entity.OfficialRuleEntry;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.RuleDefinition;

import java.util.List;
import java.util.function.BiConsumer;
import java.util.function.Supplier;

/**
 * {@link OfficialCatalog} for a table of the rules slice: copies the common fields and lets {@code details} copy the
 * fields of the kind. Nothing refers to these rows, so a retired entry is deleted.
 */
public class RuleCatalog<T extends RuleDefinition, E extends OfficialRuleEntry> implements OfficialCatalog<T, E> {

    private final OfficialRuleGateway<E> gateway;
    private final Supplier<E> factory;
    private final BiConsumer<T, E> details;

    public RuleCatalog(OfficialRuleGateway<E> gateway, Supplier<E> factory, BiConsumer<T, E> details) {
        this.gateway = gateway;
        this.factory = factory;
        this.details = details;
    }

    @Override
    public List<E> stored() {
        return gateway.findAll();
    }

    @Override
    public String keyOf(E entity) {
        return entity.getSrdKey();
    }

    @Override
    public String hashOf(E entity) {
        return entity.getContentHash();
    }

    @Override
    public E create() {
        return factory.get();
    }

    @Override
    public void write(OfficialEntry<T> entry, E entity) {
        final T definition = entry.content();
        entity.setSrdKey(entry.key());
        entity.setContentHash(entry.contentHash());
        entity.setNameDe(definition.nameDe());
        entity.setNameEn(definition.nameEn());
        entity.setDescription(definition.text());
        entity.setPage(definition.page());
        details.accept(definition, entity);
        gateway.save(entity);
    }

    @Override
    public void retire(E entity) {
        gateway.delete(entity);
    }
}
