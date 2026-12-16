package ch.Elodin.RealmQuill.slices.quest.framework.config;

import ch.Elodin.RealmQuill.slices.quest.usecase.DefaultNoticeJobs;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;

/** Nonsense jobs of the application from the resource quest/notice-jobs.json, read once at the start. */
public class JsonDefaultNoticeJobs implements DefaultNoticeJobs {

    static final String RESOURCE = "quest/notice-jobs.json";

    private record JobFile(List<Job> jobs) {
    }

    private final List<Job> jobs;

    public JsonDefaultNoticeJobs() {
        final ObjectMapper mapper = new ObjectMapper().configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
        try (InputStream in = new ClassPathResource(RESOURCE).getInputStream()) {
            jobs = List.copyOf(mapper.readValue(in, JobFile.class).jobs());
        } catch (IOException e) {
            throw new UncheckedIOException("Aushang-Vorlagen fehlen: " + RESOURCE, e);
        }
    }

    @Override
    public List<Job> jobs() {
        return jobs;
    }
}
