package ch.Elodin.RealmQuill.slices.rules.framework.persistence;

import ch.Elodin.RealmQuill.slices.rules.entity.SrdOrigin;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SrdOriginRepository extends JpaRepository<SrdOrigin, Integer> {
}
