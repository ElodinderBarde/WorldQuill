package ch.Elodin.RealmQuill.core.framework.image;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ImageBlobRepository extends JpaRepository<ImageBlob, String> {
}
