package ch.Elodin.RealmQuill.slices.notes.framework.config;

import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.notes.usecase.NotesBootstrapInteractor;
import ch.Elodin.RealmQuill.slices.notes.usecase.NotesTrashGateway;
import ch.Elodin.RealmQuill.slices.notes.usecase.NotesTrashInteractor;
import ch.Elodin.RealmQuill.slices.notes.usecase.TrashPayloadCodec;
import ch.Elodin.RealmQuill.slices.notes.usecase.WorldNotesCategoryGateway;
import ch.Elodin.RealmQuill.slices.notes.usecase.WorldNotesFolderGateway;
import ch.Elodin.RealmQuill.slices.notes.usecase.WorldNotesNoteGateway;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.time.Clock;
import java.time.Duration;

/** Recycle bin of the notes: retention time (app.notes.trash-retention, default 24 hours) and hourly purge. */
@Configuration
@EnableScheduling
public class NotesTrashConfig {

    @Bean
    public NotesTrashInteractor notesTrashInteractor(NotesTrashGateway trashGateway, TrashPayloadCodec payloadCodec,
                                                     WorldNotesFolderGateway folderGateway,
                                                     WorldNotesNoteGateway noteGateway,
                                                     WorldNotesCategoryGateway categoryGateway,
                                                     CurrentUserGateway currentUserGateway,
                                                     NotesBootstrapInteractor bootstrapInteractor,
                                                     @Value("${app.notes.trash-retention:PT24H}") Duration retention) {
        return new NotesTrashInteractor(trashGateway, payloadCodec, folderGateway, noteGateway,
                categoryGateway, currentUserGateway, bootstrapInteractor, Clock.systemUTC(), retention);
    }
}
