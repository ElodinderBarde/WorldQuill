package ch.Elodin.RealmQuill.slices.info.framework.persistence;

import ch.Elodin.RealmQuill.slices.info.entity.InfoText;
import ch.Elodin.RealmQuill.slices.info.entity.InfoTextKey;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InfoTextRepository extends JpaRepository<InfoText, InfoTextKey> {
}
