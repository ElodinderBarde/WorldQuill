package ch.Elodin.RealmQuill.slices.guide.usecase.model;

import ch.Elodin.RealmQuill.slices.guide.entity.GuidePage;

import java.time.Instant;

/** Page of the guide; content null in the list (the tree needs no text). */
public record GuidePageDTO(Long id, String folderPath, String title, String content, Instant updatedAt) {

    public static GuidePageDTO withoutContent(GuidePage page) {
        return new GuidePageDTO(page.getId(), page.getFolderPath(), page.getTitle(), null, page.getUpdatedAt());
    }

    public static GuidePageDTO of(GuidePage page) {
        return new GuidePageDTO(page.getId(), page.getFolderPath(), page.getTitle(), page.getContent(), page.getUpdatedAt());
    }
}
