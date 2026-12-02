package ch.Elodin.RealmQuill.slices.info.usecase;

import ch.Elodin.RealmQuill.slices.info.entity.FeedbackEntry;
import ch.Elodin.RealmQuill.slices.info.entity.InfoText;
import ch.Elodin.RealmQuill.slices.info.entity.InfoTextKey;

import java.util.List;
import java.util.Optional;

/** Persistence of the tab "Info". */
public interface InfoGateway {

    Optional<InfoText> findText(InfoTextKey key);

    InfoText saveText(InfoText text);

    /** The newest entries first, at most limit entries. */
    List<FeedbackEntry> newestFeedback(int limit);

    Optional<FeedbackEntry> findFeedback(long id);

    FeedbackEntry saveFeedback(FeedbackEntry entry);

    void deleteFeedback(FeedbackEntry entry);
}
