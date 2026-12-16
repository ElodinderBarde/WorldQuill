package ch.Elodin.RealmQuill.slices.auth.entity;

/** Where a login comes from: IP address and browser (User-Agent); both may be null. */
public record LoginOrigin(String ip, String browser) {

    public static final LoginOrigin UNKNOWN = new LoginOrigin(null, null);
}
