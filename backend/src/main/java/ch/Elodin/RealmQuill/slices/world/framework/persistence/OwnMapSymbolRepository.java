package ch.Elodin.RealmQuill.slices.world.framework.persistence;

import ch.Elodin.RealmQuill.slices.world.entity.OwnMapSymbol;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OwnMapSymbolRepository extends JpaRepository<OwnMapSymbol, Long> {

    Optional<OwnMapSymbol> findBySymbolKey(String symbolKey);
}
