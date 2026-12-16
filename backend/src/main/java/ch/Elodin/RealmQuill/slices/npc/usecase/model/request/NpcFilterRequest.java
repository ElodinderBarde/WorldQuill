package ch.Elodin.RealmQuill.slices.npc.usecase.model.request;
import lombok.*;

@Getter @Setter @NoArgsConstructor
public class NpcFilterRequest {
    private String search;
    private String race;
    private String npcClass;
    private String subclass;
    private String clan;
    private String clanPosition;
    private Boolean hasPicture;
    private Boolean hasShop;
    private String symbol;
    private Integer locationId;
    private Integer campaignId;
    /** true: only NPCs of the generators (generator page, Map Maker); false: only own NPCs; null: all. */
    private Boolean fromGenerator;
    /** true: only NPCs in a family; false: only NPCs without family; null: all. */
    private Boolean hasFamily;
    /** Order of the list: NpcSortOrder name (NEWEST, FAMILY); empty or unknown: oldest first. */
    private String sort;
}
