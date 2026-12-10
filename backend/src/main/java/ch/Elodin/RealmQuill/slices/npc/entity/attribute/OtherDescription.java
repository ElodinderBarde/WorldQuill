package ch.Elodin.RealmQuill.slices.npc.entity.attribute;

import ch.Elodin.RealmQuill.core.entity.SharedListEntry;import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "npc_description")
public class OtherDescription implements SharedListEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "description", unique = true)
    private String description;
    // Kompatibilität mit NpcMapper.getText()
    public String getText() { return description; }
}
