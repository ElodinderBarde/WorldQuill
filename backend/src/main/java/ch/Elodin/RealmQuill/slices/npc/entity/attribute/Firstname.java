package ch.Elodin.RealmQuill.slices.npc.entity.attribute;

import ch.Elodin.RealmQuill.core.entity.ListEntryKey;
import ch.Elodin.RealmQuill.core.entity.SharedListEntry;import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "npc_first_name")
public class Firstname implements SharedListEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "first_name")
    private String firstname;
    @ManyToOne
    @JoinColumn(name = "gender_id")
    private Gender gender;
    @ManyToOne
    @JoinColumn(name = "race_ID")
    private Race race;
    // Kompatibilität mit NpcMapper.getFirstname()
    public String getFirstname() { return firstname; }

    @Override
    public String listEntryKey() {
        return ListEntryKey.of(firstname, gender == null ? null : gender.getId(), race == null ? null : race.getId());
    }
}
