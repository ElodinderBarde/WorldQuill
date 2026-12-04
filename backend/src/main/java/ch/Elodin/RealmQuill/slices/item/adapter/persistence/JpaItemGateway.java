package ch.Elodin.RealmQuill.slices.item.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.framework.persistence.ItemRepository;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaItemGateway extends JpaEntityGateway<Item, Integer> implements ItemGateway {

    private final ItemRepository repository;

    public JpaItemGateway(ItemRepository repository) {
        super(repository, Item.class);
        this.repository = repository;
    }

    @Override
    public List<String> findDistinctSourceBooks() {
        return repository.findDistinctSourceBooks();
    }

    @Override
    public List<Item> findOfficial() {
        return repository.findBySrdKeyIsNotNull();
    }

    @Override
    public List<Item> findLinkedToOfficial() {
        return repository.findByOfficialRefIdIsNotNull();
    }
}
