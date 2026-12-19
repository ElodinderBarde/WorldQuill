package ch.Elodin.RealmQuill.slices.theme.adapter.http;

import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.theme.usecase.standard.ImageDownloader;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Optional;

/**
 * Loads images over https. Limits: time (connect and answer), size (reads at most maxBytes + 1 bytes, so a
 * large file is never held in memory completely) and format (magic bytes, not the header of the server).
 * Every failure is a warning in the log and an empty result: the caller keeps the link and tries again later.
 */
public class HttpImageDownloader implements ImageDownloader {

    private static final Logger LOG = LoggerFactory.getLogger(HttpImageDownloader.class);
    private static final String HTTPS = "https";
    private static final int HTTP_OK = 200;
    // Some image hosts refuse requests without an Accept header for images.
    private static final String ACCEPT_IMAGES = "image/webp,image/png,image/jpeg,*/*;q=0.5";

    private final HttpClient client;
    private final Duration timeout;
    private final long maxBytes;

    public HttpImageDownloader(Duration timeout, long maxBytes) {
        this.client = HttpClient.newBuilder()
                .connectTimeout(timeout)
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
        this.timeout = timeout;
        this.maxBytes = maxBytes;
    }

    @Override
    public Optional<StoredImage> download(String url) {
        try {
            final URI uri = URI.create(url);
            if (!HTTPS.equalsIgnoreCase(uri.getScheme())) {
                return failed(url, "nur https-Links werden geladen");
            }
            final HttpRequest request = HttpRequest.newBuilder(uri)
                    .timeout(timeout)
                    .header("Accept", ACCEPT_IMAGES)
                    .GET()
                    .build();
            final HttpResponse<InputStream> response = client.send(request, HttpResponse.BodyHandlers.ofInputStream());
            try (InputStream body = response.body()) {
                if (response.statusCode() != HTTP_OK) {
                    return failed(url, "HTTP " + response.statusCode());
                }
                return toImage(url, body.readNBytes(Math.toIntExact(maxBytes + 1)));
            }
        } catch (IllegalArgumentException | IOException e) {
            return failed(url, e.getMessage());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return failed(url, "abgebrochen");
        }
    }

    private Optional<StoredImage> toImage(String url, byte[] content) {
        if (content.length > maxBytes) {
            return failed(url, "grösser als " + maxBytes + " Bytes");
        }
        final Optional<ImageType> type = ImageType.ofContent(content);
        if (type.isEmpty()) {
            return failed(url, "kein PNG, JPEG, WebP oder GIF");
        }
        return Optional.of(new StoredImage(content, type.get()));
    }

    private static Optional<StoredImage> failed(String url, String reason) {
        LOG.warn("Theme-Bild nicht geladen ({}): {} - der Link bleibt aktiv", reason, url);
        return Optional.empty();
    }
}
