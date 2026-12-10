package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationOptions;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationReportDTO;

/** Called in the publish transaction after a map went live: creates what the user chose (markers, shops, NPCs). */
public interface MapPublishListener {

    PublicationReportDTO published(DrawnMap liveMap, PublicationOptions options);
}
