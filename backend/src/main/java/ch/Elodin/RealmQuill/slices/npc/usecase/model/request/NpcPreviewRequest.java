package ch.Elodin.RealmQuill.slices.npc.usecase.model.request;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class NpcPreviewRequest {
    private Integer firstnameId;
    private Integer lastnameId;
    private Integer raceId;
    private Integer classId;
    private Integer subclassId;
    private Integer levelId;
    private Integer clanId;
    private String  clanPosition;
    private Boolean hatFamilie;
    private Integer familyMemberCount;
}