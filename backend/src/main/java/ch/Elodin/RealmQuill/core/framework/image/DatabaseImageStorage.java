package ch.Elodin.RealmQuill.core.framework.image;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.Arrays;
import java.util.Optional;
import java.util.UUID;

/**
 * Stores images as BLOB in the table image_blob. Only for few shared images that must come with every deploy
 * (images of the standard themes). It is not the primary ImageStorage: a use case gets it only when its
 * configuration asks for this class by name, all others get {@link FileSystemImageStorage}.
 */
@Component
public class DatabaseImageStorage implements ImageStorage {

    private final ImageBlobRepository repository;
    private final Clock clock;

    @Autowired
    public DatabaseImageStorage(ImageBlobRepository repository) {
        this(repository, Clock.systemUTC());
    }

    DatabaseImageStorage(ImageBlobRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    @Override
    @Transactional
    public String store(StoredImage image) {
        final ImageBlob blob = new ImageBlob();
        blob.setKey(UUID.randomUUID() + "." + image.type().fileExtension());
        blob.setMediaType(image.type().mediaType());
        blob.setContent(image.content());
        blob.setCreatedAt(clock.instant());
        return repository.save(blob).getKey();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<StoredImage> load(String key) {
        return repository.findById(key).flatMap(DatabaseImageStorage::toStoredImage);
    }

    @Override
    @Transactional
    public void delete(String key) {
        repository.deleteById(key);
    }

    // A row with an unknown media type (changed by hand) counts as missing image, not as error.
    private static Optional<StoredImage> toStoredImage(ImageBlob blob) {
        return Arrays.stream(ImageType.values())
                .filter(type -> type.mediaType().equals(blob.getMediaType()))
                .findFirst()
                .map(type -> new StoredImage(blob.getContent(), type));
    }
}
