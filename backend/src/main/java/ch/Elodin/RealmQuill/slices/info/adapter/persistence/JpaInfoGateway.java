package ch.Elodin.RealmQuill.slices.info.adapter.persistence;

import ch.Elodin.RealmQuill.slices.info.entity.FeedbackEntry;
import ch.Elodin.RealmQuill.slices.info.entity.InfoText;
import ch.Elodin.RealmQuill.slices.info.entity.InfoTextKey;
import ch.Elodin.RealmQuill.slices.info.framework.persistence.FeedbackEntryRepository;
import ch.Elodin.RealmQuill.slices.info.framework.persistence.InfoTextRepository;
import ch.Elodin.RealmQuill.slices.info.usecase.InfoGateway;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaInfoGateway implements InfoGateway {

    private final InfoTextRepository texts;
    private final FeedbackEntryRepository feedback;

    public JpaInfoGateway(InfoTextRepository texts, FeedbackEntryRepository feedback) {
        this.texts = texts;
        this.feedback = feedback;
    }

    @Override
    public Optional<InfoText> findText(InfoTextKey key) {
        return texts.findById(key);
    }

    @Override
    public InfoText saveText(InfoText text) {
        return texts.save(text);
    }

    @Override
    public List<FeedbackEntry> newestFeedback(int limit) {
        return feedback.findAllByOrderByCreatedAtDescIdDesc(PageRequest.of(0, limit));
    }

    @Override
    public Optional<FeedbackEntry> findFeedback(long id) {
        return feedback.findById(id);
    }

    @Override
    public FeedbackEntry saveFeedback(FeedbackEntry entry) {
        return feedback.save(entry);
    }

    @Override
    public void deleteFeedback(FeedbackEntry entry) {
        feedback.delete(entry);
    }
}
