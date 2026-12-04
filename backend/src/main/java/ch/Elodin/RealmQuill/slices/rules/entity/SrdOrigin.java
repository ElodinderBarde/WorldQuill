package ch.Elodin.RealmQuill.slices.rules.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Species or background. facts: the short lines of the entry (ability scores, feat, skills, equipment). */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "srd_origin")
public class SrdOrigin extends OfficialRuleEntry {

    @Enumerated(EnumType.STRING)
    @Column(name = "kind", nullable = false, length = 20)
    private OriginKind kind;

    @Column(name = "facts", nullable = false, columnDefinition = "TEXT")
    private String facts;
}
