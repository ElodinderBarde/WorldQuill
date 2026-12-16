package ch.Elodin.RealmQuill.slices.notes.framework.config;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.notes.adapter.persistence.JdbcNoteImageReferences;
import ch.Elodin.RealmQuill.slices.notes.usecase.NoteImageGateway;
import ch.Elodin.RealmQuill.slices.notes.usecase.NoteImageInteractor;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

import java.time.Clock;

/** Wiring of the images of the Markdown texts. */
@Configuration
public class NoteImageConfig {

    @Bean
    public NoteImageInteractor noteImageInteractor(NoteImageGateway images, ImageStorage storage, JdbcTemplate jdbc,
                                                   CurrentUserGateway currentUser, Clock clock) {
        return new NoteImageInteractor(images, storage, new JdbcNoteImageReferences(jdbc), currentUser, clock);
    }
}
