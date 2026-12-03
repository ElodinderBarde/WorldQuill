package ch.Elodin.RealmQuill.slices.backup.adapter.web;

import ch.Elodin.RealmQuill.slices.backup.adapter.archive.ZipBackupCodec;
import ch.Elodin.RealmQuill.slices.backup.usecase.BackupExportInteractor;
import ch.Elodin.RealmQuill.slices.backup.usecase.BackupImportInteractor;
import ch.Elodin.RealmQuill.slices.backup.usecase.BackupNotPossibleException;
import ch.Elodin.RealmQuill.slices.backup.usecase.BackupOwner;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupImportResult;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.time.LocalDate;
import java.util.Map;

/** Backup of the own account as a ZIP file: download, and upload into an account without worlds. */
@RestController
@RequestMapping("/api/backup")
public class BackupController {

    private static final MediaType ZIP = MediaType.parseMediaType("application/zip");
    private static final String FILE_PREFIX = "realmquill-sicherung-";

    private final BackupExportInteractor exportInteractor;
    private final BackupImportInteractor importInteractor;
    private final ZipBackupCodec codec;
    private final BackupOwner owner;

    public BackupController(BackupExportInteractor exportInteractor, BackupImportInteractor importInteractor,
                            ZipBackupCodec codec, BackupOwner owner) {
        this.exportInteractor = exportInteractor;
        this.importInteractor = importInteractor;
        this.codec = codec;
        this.owner = owner;
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> export() {
        final ByteArrayOutputStream file = new ByteArrayOutputStream();
        codec.write(exportInteractor.export(owner.currentOwnerId()), file);
        return ResponseEntity.ok()
                .contentType(ZIP)
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename(FILE_PREFIX + LocalDate.now() + ".zip").build().toString())
                .body(file.toByteArray());
    }

    @PostMapping("/import")
    public BackupImportResult importBackup(@RequestParam("file") MultipartFile file) throws IOException {
        try (InputStream content = file.getInputStream()) {
            return importInteractor.importInto(codec.read(content), owner.currentOwnerId());
        }
    }

    @ExceptionHandler(BackupNotPossibleException.class)
    public ResponseEntity<Map<String, Object>> notPossible(BackupNotPossibleException ex) {
        final HttpStatus status = HttpStatus.CONFLICT;
        return ResponseEntity.status(status).body(Map.of("code", "BACKUP_NOT_POSSIBLE", "message", ex.getMessage(),
                "status", status.value()));
    }
}
