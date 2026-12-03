package ch.Elodin.RealmQuill.slices.backup.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupArchive;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupImportResult;

import org.junit.jupiter.api.Test;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class TemplateAccountCopyTest {

    private static final String TEMPLATE_NAME = "vorlage";
    private static final long TEMPLATE_ID = 3;
    private static final long NEW_USER_ID = 42;

    private final BackupExportInteractor exportInteractor = mock(BackupExportInteractor.class);
    private final BackupImportInteractor importInteractor = mock(BackupImportInteractor.class);
    private final AppUserGateway userGateway = mock(AppUserGateway.class);

    private TemplateAccountCopy copy(String templateUsername) {
        return new TemplateAccountCopy(exportInteractor, importInteractor, userGateway, templateUsername);
    }

    @Test
    void withoutTemplateName_nothingIsCopied() {
        final TemplateAccountCopy blank = copy("  ");

        assertFalse(blank.isConfigured());
        assertFalse(copy(null).isConfigured());
        assertTrue(blank.copyTo(NEW_USER_ID).isEmpty());
        verifyNoInteractions(userGateway, exportInteractor, importInteractor);
    }

    @Test
    void unknownTemplate_nothingIsCopied() {
        when(userGateway.findByUsername(TEMPLATE_NAME)).thenReturn(Optional.empty());

        assertTrue(copy(TEMPLATE_NAME).copyTo(NEW_USER_ID).isEmpty());
        verifyNoInteractions(exportInteractor, importInteractor);
    }

    @Test
    void templateIsTheAccountItself_nothingIsCopied() {
        when(userGateway.findByUsername(TEMPLATE_NAME)).thenReturn(Optional.of(user(NEW_USER_ID)));

        assertTrue(copy(TEMPLATE_NAME).copyTo(NEW_USER_ID).isEmpty());
        verify(exportInteractor, never()).export(anyLong());
        verify(importInteractor, never()).importInto(any(), anyLong());
    }

    @Test
    void knownTemplate_isExportedAndImportedIntoTheNewAccount_nameIsTrimmed() {
        final BackupArchive archive = new BackupArchive(BackupArchive.FORMAT_VERSION, "now", Map.of(), Map.of(), Map.of());
        final BackupImportResult result = new BackupImportResult(Map.of("world", 1), 0, 0);
        when(userGateway.findByUsername(TEMPLATE_NAME)).thenReturn(Optional.of(user(TEMPLATE_ID)));
        when(exportInteractor.export(TEMPLATE_ID)).thenReturn(archive);
        when(importInteractor.importInto(archive, NEW_USER_ID)).thenReturn(result);

        final TemplateAccountCopy templateCopy = copy(" " + TEMPLATE_NAME + " ");

        assertEquals(Optional.of(result), templateCopy.copyTo(NEW_USER_ID));
        assertEquals(TEMPLATE_NAME, templateCopy.templateUsername());
    }

    private static AppUser user(long id) {
        return AppUser.builder().id(id).username(TEMPLATE_NAME).build();
    }
}
