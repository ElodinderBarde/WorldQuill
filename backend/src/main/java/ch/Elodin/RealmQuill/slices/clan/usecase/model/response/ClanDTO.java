package ch.Elodin.RealmQuill.slices.clan.usecase.model.response;
import lombok.*;

@Getter @Setter @NoArgsConstructor
public class ClanDTO {
    private Integer id;
    private String clan;
    private Integer memberCount;
    private String isFamilyClan;
    private Integer locationId;
    private String cityName;
    private String villageName;
    private String clanNotes;
    // Neu nach DB-Migration
    private Integer campaignId;
    /** Faction (World view) above the clan; null = none. */
    private Integer factionId;
    /** No longer active; the clan pages show it apart. */
    private boolean historical;
}
