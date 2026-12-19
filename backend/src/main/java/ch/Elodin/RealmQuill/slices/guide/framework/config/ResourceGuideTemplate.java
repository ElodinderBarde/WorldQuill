package ch.Elodin.RealmQuill.slices.guide.framework.config;

import ch.Elodin.RealmQuill.slices.guide.usecase.GuideTemplate;

import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

/**
 * Pages of the resource folder guide/: the folders become the folder path,
 * the file name without ".md" the title.
 */
public class ResourceGuideTemplate implements GuideTemplate {

    static final String ROOT = "guide/";
    private static final String PATTERN = "classpath*:" + ROOT + "**/*.md";
    private static final String EXTENSION = ".md";

    @Override
    public List<Page> pages() {
        try {
            final Resource[] resources = new PathMatchingResourcePatternResolver().getResources(PATTERN);
            return Arrays.stream(resources).map(ResourceGuideTemplate::pageOf).filter(Objects::nonNull).toList();
        } catch (IOException e) {
            throw new UncheckedIOException("Guide-Vorlage nicht lesbar", e);
        }
    }

    private static Page pageOf(Resource resource) {
        try {
            final String location = URLDecoder.decode(resource.getURL().toString(), StandardCharsets.UTF_8);
            final int root = location.lastIndexOf("/" + ROOT);
            if (root < 0) {
                return null;
            }
            final String relative = location.substring(root + ROOT.length() + 1);
            final int slash = relative.lastIndexOf('/');
            final String folderPath = slash < 0 ? "" : relative.substring(0, slash);
            final String fileName = relative.substring(slash + 1);
            final String title = fileName.substring(0, fileName.length() - EXTENSION.length());
            return new Page(folderPath, title, resource.getContentAsString(StandardCharsets.UTF_8));
        } catch (IOException e) {
            throw new UncheckedIOException("Guide-Seite nicht lesbar: " + resource.getDescription(), e);
        }
    }
}
