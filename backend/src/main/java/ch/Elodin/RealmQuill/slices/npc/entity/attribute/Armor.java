package ch.Elodin.RealmQuill.slices.npc.entity.attribute;

import ch.Elodin.RealmQuill.core.entity.ListEntryKey;
import ch.Elodin.RealmQuill.core.entity.SharedListEntry;import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "npc_armor")
public class Armor implements SharedListEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;

    @Column(name = "acvalue")
    private int acValue;

    public Integer getArmorClass() {
        return acValue;
    }

    @Override
    public String listEntryKey() {
        return ListEntryKey.of(acValue);
    }
}
