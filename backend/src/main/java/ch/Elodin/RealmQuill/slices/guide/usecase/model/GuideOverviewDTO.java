package ch.Elodin.RealmQuill.slices.guide.usecase.model;

import java.util.List;

/** The pages of the guide (without text), whether the user hides the guide and whether he may edit it. */
public record GuideOverviewDTO(List<GuidePageDTO> pages, boolean hidden, boolean editable) {
}
