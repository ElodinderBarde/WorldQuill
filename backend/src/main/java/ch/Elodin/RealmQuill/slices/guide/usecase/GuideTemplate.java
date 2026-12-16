package ch.Elodin.RealmQuill.slices.guide.usecase;

import java.util.List;

/** Port: the pages of the guide that the application brings (start content of an empty guide). */
public interface GuideTemplate {

    record Page(String folderPath, String title, String content) {
    }

    List<Page> pages();
}
