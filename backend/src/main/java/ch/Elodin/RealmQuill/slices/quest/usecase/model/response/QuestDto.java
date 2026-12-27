package ch.Elodin.RealmQuill.slices.quest.usecase.model.response;

import ch.Elodin.RealmQuill.slices.quest.entity.EnumQuest;
import lombok.*;

@Getter @Setter @NoArgsConstructor
public class QuestDto {
    private int questID;
    private String questName;
    private String description;
    private EnumQuest status;
    private String group;
    /** Reward in copper pieces; null = none. */
    private Integer rewardCopper;
    /** Item of the catalog as reward; null = none. */
    private Integer rewardItemId;
    private String rewardItemName;
    /** Further reward as free text. */
    private String rewardText;
    private String locationName;
    private String notes;
    private boolean active;
    private int previousQuestId;
    private int campaignId;
    /** Location of the quest; 0 without location. */
    private int locationId;
    private String startCondition;
    private String endCondition;
    // Posted on the notice board of its place.
    private boolean posted;
    private boolean mainQuest;
}
