package ch.Elodin.RealmQuill.slices.rules.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Feature of a class or subclass. className: English key (FIGHTER); subclassDe null = feature of the class itself. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "srd_class_feature")
public class SrdClassFeature extends OfficialRuleEntry {

    @Column(name = "class_name", nullable = false, length = 20)
    private String className;

    @Column(name = "subclass_de", length = 60)
    private String subclassDe;

    @Column(name = "subclass_en", length = 60)
    private String subclassEn;

    @Column(name = "class_level", nullable = false)
    private int level;
}
