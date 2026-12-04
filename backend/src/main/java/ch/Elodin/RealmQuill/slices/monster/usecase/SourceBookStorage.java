package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;

import java.util.List;
import java.util.Optional;

/**
 * PDF files of the source books (Monster Manual ...). The files are not part of the application:
 * the user puts his own copies into the configured folder; the file name is the name of the source.
 */
public interface SourceBookStorage {

    /** Names of the available books (file name without ".pdf"). */
    List<String> bookNames();

    /** The PDF of the book; the name is compared without case. Empty when there is no such file. */
    Optional<SourceBookFile> locate(String bookName);

    /** Folder of the files, for the hint when a book is missing. */
    String location();
}
