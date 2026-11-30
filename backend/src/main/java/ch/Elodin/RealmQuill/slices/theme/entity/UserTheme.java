package ch.Elodin.RealmQuill.slices.theme.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

import java.time.Instant;

/** Own theme of a user: name and the CSS values (JSON object, key = theme token, value = CSS text). */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "user_theme")
public class UserTheme {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Column(nullable = false, length = 60)
    private String name;

    @Column(name = "values_json", nullable = false, columnDefinition = "MEDIUMTEXT")
    private String valuesJson;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
