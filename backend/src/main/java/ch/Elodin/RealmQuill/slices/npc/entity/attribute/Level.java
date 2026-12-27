package ch.Elodin.RealmQuill.slices.npc.entity.attribute;

import ch.Elodin.RealmQuill.core.entity.ListEntryKey;
import ch.Elodin.RealmQuill.core.entity.SharedListEntry;import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "npc_level")
public class Level implements SharedListEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "lvl_value", unique = true)
    private Integer lvl;
    // Kompatibilität mit NpcMapper Level::getLvl
    public Integer getLvl() { return lvl; }

    @Override
    public String listEntryKey() {
        return ListEntryKey.of(lvl);
    }
}
