package ch.Elodin.RealmQuill.slices.info.usecase.model;

import ch.Elodin.RealmQuill.slices.info.entity.FeedbackKind;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackPage;

/** page is optional (null = general). */
public record FeedbackRequest(FeedbackKind kind, FeedbackPage page, String text) {
}
