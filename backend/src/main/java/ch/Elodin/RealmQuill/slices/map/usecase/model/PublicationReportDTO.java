package ch.Elodin.RealmQuill.slices.map.usecase.model;

import java.util.List;

/**
 * What publishing created, moved and removed; npcsCreated: staff, inhabitants and travellers; householdsCreated:
 * dwellings with a new household. notes: hints for the user (for example shops that stay).
 */
public record PublicationReportDTO(int markersCreated, int markersUpdated, int markersRemoved, int shopsCreated,
                                   int npcsCreated, int householdsCreated, List<String> notes) {

    public static final PublicationReportDTO EMPTY = new PublicationReportDTO(0, 0, 0, 0, 0, 0, List.of());

    public static PublicationReportDTO note(String note) {
        return new PublicationReportDTO(0, 0, 0, 0, 0, 0, List.of(note));
    }
}
