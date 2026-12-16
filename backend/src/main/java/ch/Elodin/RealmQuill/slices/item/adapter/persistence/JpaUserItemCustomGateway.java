package ch.Elodin.RealmQuill.slices.item.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.item.entity.UserItemCustom;
import ch.Elodin.RealmQuill.slices.item.framework.persistence.UserItemCustomRepository;
import ch.Elodin.RealmQuill.slices.item.usecase.UserItemCustomGateway;

import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class JpaUserItemCustomGateway extends JpaEntityGateway<UserItemCustom, Long> implements UserItemCustomGateway {

    private final UserItemCustomRepository repository;

    public JpaUserItemCustomGateway(UserItemCustomRepository repository) {
        super(repository, UserItemCustom.class);
        this.repository = repository;
    }

    @Override
    public Optional<UserItemCustom> findByItemId(int itemId) {
        return repository.findByItemId(itemId);
    }
}
