package ch.Elodin.RealmQuill.slices.npc.entity.attribute;

import ch.Elodin.RealmQuill.core.entity.ListEntryKey;
import ch.Elodin.RealmQuill.core.entity.SharedListEntry;import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "npc_accent")
public class Betonung implements SharedListEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "name", unique = true)
    private String name;
    // Kompatibilität mit NpcMapper.getBetonung()
    public String getBetonung() { return name; }

    @Override
    public String listEntryKey() {
        return ListEntryKey.of(name);
    }
}
