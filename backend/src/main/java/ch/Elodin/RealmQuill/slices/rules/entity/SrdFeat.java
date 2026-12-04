package ch.Elodin.RealmQuill.slices.rules.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Feat of the official rules. header: category and prerequisite as printed ("Allgemeines Talent (Voraussetzung: ...)"). */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "srd_feat")
public class SrdFeat extends OfficialRuleEntry {

    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false, length = 20)
    private FeatCategory category;

    @Column(name = "header", nullable = false, length = 200)
    private String header;
}
