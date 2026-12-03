package ch.Elodin.RealmQuill.slices.theme.framework.persistence;

import ch.Elodin.RealmQuill.slices.theme.entity.StandardTheme;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StandardThemeRepository extends JpaRepository<StandardTheme, Integer> {

    List<StandardTheme> findAllByOrderBySortOrderAsc();

    List<StandardTheme> findByImageSourceUrlIsNotNullAndImageKeyIsNull();
}
