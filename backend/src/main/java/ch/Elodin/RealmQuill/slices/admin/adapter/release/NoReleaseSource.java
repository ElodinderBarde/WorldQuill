package ch.Elodin.RealmQuill.slices.admin.adapter.release;

import ch.Elodin.RealmQuill.slices.admin.usecase.ReleaseSource;

import java.util.Optional;

/** Placeholder until the server exists: there is no release source yet. */
public class NoReleaseSource implements ReleaseSource {

    @Override
    public boolean isConfigured() {
        return false;
    }

    @Override
    public Optional<String> latestVersion() {
        return Optional.empty();
    }
}
