package ch.Elodin.RealmQuill.slices.job.usecase;

/** Port: payload and result of the jobs as JSON. */
public interface JobPayloadCodec {

    String write(Object value);

    <T> T read(String json, Class<T> type);
}
