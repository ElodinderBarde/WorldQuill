package ch.Elodin.RealmQuill.slices.backup.framework.config;

import ch.Elodin.RealmQuill.core.framework.persistence.OwnerTenantResolver;
import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import ch.Elodin.RealmQuill.slices.auth.usecase.NewUserInitializer;
import ch.Elodin.RealmQuill.slices.backup.adapter.archive.ZipBackupCodec;
import ch.Elodin.RealmQuill.slices.backup.framework.persistence.JdbcBackupStore;
import ch.Elodin.RealmQuill.slices.backup.framework.security.TenantBackupOwner;
import ch.Elodin.RealmQuill.slices.backup.framework.storage.MapBackupFiles;
import ch.Elodin.RealmQuill.slices.backup.usecase.BackupExportInteractor;
import ch.Elodin.RealmQuill.slices.backup.usecase.BackupFiles;
import ch.Elodin.RealmQuill.slices.backup.usecase.BackupImportInteractor;
import ch.Elodin.RealmQuill.slices.backup.usecase.BackupOwner;
import ch.Elodin.RealmQuill.slices.backup.usecase.BackupStore;
import ch.Elodin.RealmQuill.slices.backup.usecase.NotesMarkdown;
import ch.Elodin.RealmQuill.slices.backup.usecase.TemplateAccountCopy;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupSchema;
import ch.Elodin.RealmQuill.slices.map.usecase.MapFileStorage;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.SvgSanitizer;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.PlatformTransactionManager;

import java.time.Clock;

/** Wiring of the backup slice. */
@Configuration
public class BackupConfig {

    @Bean
    public BackupSchema backupSchema(ObjectMapper objectMapper) {
        return BackupTables.schema(objectMapper);
    }

    @Bean
    public BackupFiles backupFiles(MapFileStorage mapFileStorage, SvgSanitizer svgSanitizer) {
        return new MapBackupFiles(mapFileStorage, svgSanitizer);
    }

    @Bean
    public BackupStore backupStore(JdbcTemplate jdbcTemplate) {
        return new JdbcBackupStore(jdbcTemplate);
    }

    @Bean
    public BackupExportInteractor backupExportInteractor(BackupSchema schema, BackupStore store, ImageStorage imageStorage,
                                                         BackupFiles files) {
        return new BackupExportInteractor(schema, store, imageStorage, files, new NotesMarkdown(), Clock.systemUTC());
    }

    @Bean
    public BackupImportInteractor backupImportInteractor(BackupSchema schema, BackupStore store, ImageStorage imageStorage,
                                                         BackupFiles files) {
        return new BackupImportInteractor(schema, store, imageStorage, files, BackupTables.WORLD_TABLE, BackupTables.WORLD_NAME_COLUMN);
    }

    @Bean
    public ZipBackupCodec zipBackupCodec(ObjectMapper objectMapper) {
        return new ZipBackupCodec(objectMapper);
    }

    @Bean
    public BackupOwner backupOwner(OwnerTenantResolver tenantResolver) {
        return new TenantBackupOwner(tenantResolver);
    }

    @Bean
    public TemplateAccountCopy templateAccountCopy(BackupExportInteractor exportInteractor, BackupImportInteractor importInteractor,
                                                   AppUserGateway userGateway,
                                                   @Value("${app.registration.template-user:}") String templateUsername) {
        return new TemplateAccountCopy(exportInteractor, importInteractor, userGateway, templateUsername);
    }

    @Bean
    public NewUserInitializer templateAccountInitializer(TemplateAccountCopy templateCopy,
                                                         PlatformTransactionManager transactionManager) {
        return new TemplateAccountInitializer(templateCopy, transactionManager);
    }
}
