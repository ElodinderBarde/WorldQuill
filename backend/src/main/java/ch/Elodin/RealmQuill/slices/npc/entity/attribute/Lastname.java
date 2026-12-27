package ch.Elodin.RealmQuill.slices.npc.entity.attribute;

import ch.Elodin.RealmQuill.core.entity.ListEntryKey;
import ch.Elodin.RealmQuill.core.entity.SharedListEntry;import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "npc_last_name")
public class Lastname implements SharedListEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "last_name")
    private String lastname;
    @ManyToOne
    @JoinColumn(name = "race_id")
    private Race race;
    // Kompatibilität mit NpcMapper.getLastname()
    public String getLastname() { return lastname; }

    @Override
    public String listEntryKey() {
        return ListEntryKey.of(lastname, race == null ? null : race.getId());
    }
}
