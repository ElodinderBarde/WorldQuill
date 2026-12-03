package ch.Elodin.RealmQuill.slices.admin.usecase;

import java.util.Optional;

/** Where the newest released version comes from (e.g. a release file on the server). */
public interface ReleaseSource {

    boolean isConfigured();

    Optional<String> latestVersion();
}
