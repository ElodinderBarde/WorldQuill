package ch.Elodin.RealmQuill.slices.rules.entity;

import jakarta.persistence.Column;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import lombok.Setter;

/**
 * Common part of an entry of the official rules (German SRD 5.2.1): stable key, hash of the content, German and
 * English name, German text and page in the German SRD. Written only by the seeder; read only for the users.
 */
@Getter @Setter
@MappedSuperclass
public abstract class OfficialRuleEntry {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "srd_key", nullable = false, length = 100)
    private String srdKey;

    @Column(name = "content_hash", nullable = false, length = 64)
    private String contentHash;

    @Column(name = "name_de", nullable = false, length = 80)
    private String nameDe;

    @Column(name = "name_en", nullable = false, length = 80)
    private String nameEn;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "page", nullable = false)
    private int page;
}
