package ch.Elodin.RealmQuill.slices.npc.entity.attribute;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "npc_picture")
public class Picture {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "picture")
    private String picture;
}
