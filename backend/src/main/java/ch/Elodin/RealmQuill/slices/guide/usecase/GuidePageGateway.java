package ch.Elodin.RealmQuill.slices.guide.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.guide.entity.GuidePage;

import java.util.List;

/** Pages of the guide (shared by all users). */
public interface GuidePageGateway extends EntityGateway<GuidePage, Long> {

    List<GuidePage> findByTitle(String title);

    long count();
}
