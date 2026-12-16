package ch.Elodin.RealmQuill.slices.quest.usecase;

import ch.Elodin.RealmQuill.slices.settlement.entity.PlaceKind;

import java.util.List;

/** Nonsense jobs of the application: shown until the user has own ones, and the start of his own list. */
public interface DefaultNoticeJobs {

    /** One job; placeKind null: for every kind of place. */
    record Job(PlaceKind placeKind, String title, String text) {
    }

    List<Job> jobs();
}
