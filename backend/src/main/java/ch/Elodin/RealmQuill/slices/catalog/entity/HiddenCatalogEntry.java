package ch.Elodin.RealmQuill.slices.catalog.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.TenantId;

/** A monster or item that the current user does not want to see in his lists. */
@Getter @NoArgsConstructor
@Entity @Table(name = "hidden_catalog_entry")
public class HiddenCatalogEntry {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Enumerated(EnumType.STRING)
    @Column(name = "catalog", nullable = false, length = 10)
    private CatalogKind catalog;

    @Column(name = "entry_id", nullable = false)
    private int entryId;

    public HiddenCatalogEntry(CatalogKind catalog, int entryId) {
        this.catalog = catalog;
        this.entryId = entryId;
    }
}
