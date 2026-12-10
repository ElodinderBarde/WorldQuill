package ch.Elodin.RealmQuill.slices.auth.framework.mail;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.function.UnaryOperator;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Fills the placeholders {{name}} of the templates in resources/mail (one .txt and one .html per mail).
 * Values in the HTML part are escaped: the user name comes from the user.
 */
@Component
public class MailTemplateRenderer {

    private static final String TEMPLATE_FOLDER = "mail/";
    private static final String TEXT_SUFFIX = ".txt";
    private static final String HTML_SUFFIX = ".html";
    private static final Pattern PLACEHOLDER = Pattern.compile("\\{\\{(\\w+)}}");

    public record RenderedMail(String text, String html) {
    }

    /** @throws IllegalStateException when the template is missing or uses a placeholder without value */
    public RenderedMail render(String templateName, Map<String, String> values) {
        return new RenderedMail(
                fill(load(templateName + TEXT_SUFFIX), values, UnaryOperator.identity()),
                fill(load(templateName + HTML_SUFFIX), values, HtmlUtils::htmlEscape));
    }

    private String fill(String template, Map<String, String> values, UnaryOperator<String> escape) {
        final Matcher matcher = PLACEHOLDER.matcher(template);
        final StringBuilder result = new StringBuilder();
        while (matcher.find()) {
            final String name = matcher.group(1);
            final String value = values.get(name);
            if (value == null) {
                throw new IllegalStateException("Mail-Vorlage braucht den Wert '" + name + "'");
            }
            matcher.appendReplacement(result, Matcher.quoteReplacement(escape.apply(value)));
        }
        matcher.appendTail(result);
        return result.toString();
    }

    private String load(String fileName) {
        final ClassPathResource resource = new ClassPathResource(TEMPLATE_FOLDER + fileName);
        try (InputStream input = resource.getInputStream()) {
            return new String(input.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Mail-Vorlage fehlt: " + fileName, e);
        }
    }
}
