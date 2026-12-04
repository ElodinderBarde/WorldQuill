package ch.Elodin.RealmQuill.slices.monster.entity;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;
import java.util.Objects;
import java.util.stream.Stream;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "monster")
public class Monster {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "monster_name")
    private String monsterName;
    @Column(name = "challenge_rating")
    private Double challengeRating;
    @Column(name = "is_shiftable")
    private Integer isShiftable;
    @Column(name = "is_favorite")
    private Integer isFavorite;
    @Column(name = "source_book")
    private String sourceBook;
    @Column(name = "page_1") private Integer page1;
    @Column(name = "page_2") private Integer page2;
    @Column(name = "page_3") private Integer page3;
    @Column(name = "keyword")
    private String keyword;
    @Column(name = "monster_index")
    private Integer monsterIndex;
    @Column(name = "description")
    private String description;
    /** Key of the official rules file; null for monsters from books and own monsters. */
    @Column(name = "srd_key", length = 80)
    private String srdKey;
    @Column(name = "content_hash", length = 64)
    private String contentHash;
    @Column(name = "name_en", length = 80)
    private String nameEn;
    /** Book monster: id of the official monster with the same stat block. Plain id, no relation (join limit). */
    @Column(name = "official_ref_id")
    private Integer officialRefId;

    /** The pages of the monster in its PDF (1 = first page): ascending, each once, without empty or invalid values. */
    public List<Integer> sourcePages() {
        return Stream.of(page1, page2, page3).filter(Objects::nonNull).filter(page -> page > 0).distinct().sorted().toList();
    }
}
