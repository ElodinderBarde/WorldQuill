package ch.Elodin.RealmQuill.slices.npc.usecase.model.response;

import ch.Elodin.RealmQuill.slices.npc.entity.EnumSymbol;
import lombok.*;

import java.util.Map;

@Getter @Setter @NoArgsConstructor
public class NpcReadDTO {
    private int npcId;
    // Optimistic locking: the client sends it back as If-Match with its next change.
    private Long version;
    private String firstname;
    private String lastname;
    private String clan;
    private String clanPosition;
    // The party has met the NPC (dashboard figure "NPCs getroffen").
    private boolean met;
    private Integer age;
    private String race;
    private String gender;
    private String npcClass;
    private String subclass;
    private String background;
    private String personality;
    private String flaw;
    private String ideals;
    private String likes;
    private String dislikes;
    private String hairstyle;
    private String haircolor;
    private String beardstyle;
    private String talkingStyle;
    private String jackets;
    private String trousers;
    private String kleidungsQuali;
    private String jewellery;
    private Integer armor;
    private String betonung;
    private String pictureUrl;
    private String otherDescription;
    private String notes;
    private Integer level;
    private StatsDTO stats;
    private String shopRelation;
    private String family;
    private EnumSymbol symbol;
    // Neu nach DB-Migration
    private Integer campaignId;
    private Long noteId;
    // Ids for the NPC page: current lookup values (NpcAttribute name -> id), clan, place and workplace.
    private Map<String, Integer> attributeIds;
    private Integer clanId;
    private Integer locationId;
    private String locationName;
    private Integer homeLocationId;
    private String homeLocationName;
    private Integer homeMarkerId;
    private String homeMarkerLabel;
    private Integer shopId;
    private String shopName;
    private Integer shopLocationId;
    private String shopLocationName;
    private Integer employeeRoleId;
    private String employeeRole;
    private Integer customerRoleId;
    private String customerRole;
}
