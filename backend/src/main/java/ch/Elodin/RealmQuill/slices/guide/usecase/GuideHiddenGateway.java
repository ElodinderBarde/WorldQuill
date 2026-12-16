package ch.Elodin.RealmQuill.slices.guide.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.guide.entity.GuideHidden;

/** Mark "guide hidden" of the current user (the tenant restricts findAll to him). */
public interface GuideHiddenGateway extends EntityGateway<GuideHidden, Long> {
}
