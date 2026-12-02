package ch.Elodin.RealmQuill.slices.sourceaccess.framework.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/** Access file (app.source-access.file, environment variable SOURCE_ACCESS_FILE). */
@ConfigurationProperties(prefix = "app.source-access")
public record SourceAccessProperties(@DefaultValue("./data/source-access.json") String file) {
}
