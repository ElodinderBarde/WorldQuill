package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.OwnMapSymbol;
import ch.Elodin.RealmQuill.slices.world.framework.persistence.OwnMapSymbolRepository;
import ch.Elodin.RealmQuill.slices.world.usecase.OwnMapSymbolGateway;

import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class JpaOwnMapSymbolGateway extends JpaEntityGateway<OwnMapSymbol, Long> implements OwnMapSymbolGateway {

    private final OwnMapSymbolRepository repository;

    public JpaOwnMapSymbolGateway(OwnMapSymbolRepository repository) {
        super(repository, OwnMapSymbol.class);
        this.repository = repository;
    }

    @Override
    public Optional<OwnMapSymbol> findBySymbolKey(String symbolKey) {
        return repository.findBySymbolKey(symbolKey);
    }
}
