package ch.Elodin.RealmQuill.slices.item.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.item.entity.UserItemPrice;
import ch.Elodin.RealmQuill.slices.item.framework.persistence.UserItemPriceRepository;
import ch.Elodin.RealmQuill.slices.item.usecase.UserItemPriceGateway;

import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class JpaUserItemPriceGateway extends JpaEntityGateway<UserItemPrice, Long> implements UserItemPriceGateway {

    private final UserItemPriceRepository repository;

    public JpaUserItemPriceGateway(UserItemPriceRepository repository) {
        super(repository, UserItemPrice.class);
        this.repository = repository;
    }

    @Override
    public Optional<UserItemPrice> findByItemId(int itemId) {
        return repository.findByItemId(itemId);
    }
}
