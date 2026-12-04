package ch.Elodin.RealmQuill.slices.monster.usecase.model.response;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class MonsterDTO {
    private Integer id;
    private String name;
    private String description;
    private Double challengeRating;
    private Integer isShiftable;
    private String sourceBook;
    private Integer page1;
    private Integer page2;
    private Integer page3;
    private Integer isFavorite;
    private String keyword;
    private Integer monsterIndex;
    // Read only: English name (official monsters) and the official twin of a book monster.
    private String nameEn;
    private Integer officialRefId;
    // Read only: the current user has hidden the monster (only in the list of the board).
    private boolean hidden;
}
