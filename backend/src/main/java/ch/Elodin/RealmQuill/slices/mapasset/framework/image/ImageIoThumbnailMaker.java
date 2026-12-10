package ch.Elodin.RealmQuill.slices.mapasset.framework.image;

import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetFileType;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.AssetThumbnailMaker;

import javax.imageio.ImageIO;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Optional;

/**
 * Thumbnails with ImageIO. PNG and WebP (reader of TwelveMonkeys imageio-webp, registered by the service loader) are
 * scaled down to a PNG. SVG needs none (it scales in the browser).
 */
public class ImageIoThumbnailMaker implements AssetThumbnailMaker {

    static final int THUMBNAIL_SIZE = 128;

    @Override
    public Optional<byte[]> thumbnail(byte[] content, AssetFileType type) {
        if (type == AssetFileType.SVG) {
            return Optional.empty();
        }
        try {
            final BufferedImage source = ImageIO.read(new ByteArrayInputStream(content));
            if (source == null) {
                throw new IllegalArgumentException("Das Bild ist beschädigt.");
            }
            if (source.getWidth() <= THUMBNAIL_SIZE && source.getHeight() <= THUMBNAIL_SIZE) {
                return Optional.empty();
            }
            return Optional.of(scaled(source));
        } catch (IOException e) {
            throw new IllegalArgumentException("Das Bild ist nicht lesbar.");
        }
    }

    private static byte[] scaled(BufferedImage source) throws IOException {
        final double factor = (double) THUMBNAIL_SIZE / Math.max(source.getWidth(), source.getHeight());
        final int width = Math.max(1, (int) Math.round(source.getWidth() * factor));
        final int height = Math.max(1, (int) Math.round(source.getHeight() * factor));
        final BufferedImage target = new BufferedImage(width, height, BufferedImage.TYPE_INT_ARGB);
        final Graphics2D graphics = target.createGraphics();
        try {
            graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
            graphics.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
            graphics.drawImage(source, 0, 0, width, height, null);
        } finally {
            graphics.dispose();
        }
        final ByteArrayOutputStream output = new ByteArrayOutputStream();
        ImageIO.write(target, "png", output);
        return output.toByteArray();
    }
}
