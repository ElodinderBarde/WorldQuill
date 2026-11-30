package ch.Elodin.RealmQuill.slices.theme.framework.persistence;

import ch.Elodin.RealmQuill.slices.theme.entity.UserTheme;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserThemeRepository extends JpaRepository<UserTheme, Long> {

    List<UserTheme> findAllByOrderByNameAsc();

    Optional<UserTheme> findByNameIgnoreCase(String name);
}
