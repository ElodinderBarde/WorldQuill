package ch.Elodin.RealmQuill.slices.guide.framework.persistence;

import ch.Elodin.RealmQuill.slices.guide.entity.GuidePage;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GuidePageRepository extends JpaRepository<GuidePage, Long> {

    List<GuidePage> findByTitle(String title);
}
