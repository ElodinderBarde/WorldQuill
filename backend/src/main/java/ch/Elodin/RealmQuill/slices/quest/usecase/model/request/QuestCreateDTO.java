package ch.Elodin.RealmQuill.slices.quest.usecase.model.request;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import lombok.*;

import javax.net.ssl.SSLSession;

@Getter @Setter @NoArgsConstructor
public class QuestCreateDTO {
    private String questname;
    private String description;
    private String group;
    private String rewardText;
    /** Reward in copper pieces; null = none. */
    private Integer rewardCopper;
    /** Item of the catalog; null = none. */
    private Integer rewardItemId;
    private boolean isActive;
    private String status;
    private int questlocationId;
    private String questLocation;
    private Integer previousQuestId;
    private Integer campaignId;
    private String notes;
    private String startCondition;
    private String endCondition;
    private Campaign campaign;


}
