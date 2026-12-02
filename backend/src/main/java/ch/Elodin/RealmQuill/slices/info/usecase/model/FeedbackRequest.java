package ch.Elodin.RealmQuill.slices.info.usecase.model;

import ch.Elodin.RealmQuill.slices.info.entity.FeedbackKind;

public record FeedbackRequest(FeedbackKind kind, String text) {
}
