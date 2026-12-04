package ch.Elodin.RealmQuill.core.usecase.official;

/**
 * One entry of an official rules file (German SRD 5.2.1).
 *
 * @param key         stable key of the entry (from the English name), unique per file
 * @param contentHash hash of the whole entry: a changed hash means a changed entry
 * @param content     the entry
 */
public record OfficialEntry<T>(String key, String contentHash, T content) {
}
