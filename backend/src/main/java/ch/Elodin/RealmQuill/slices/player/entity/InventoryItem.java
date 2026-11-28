package ch.Elodin.RealmQuill.slices.player.entity;

import ch.Elodin.RealmQuill.slices.item.entity.Item;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

/**
 * Entry of an inventory: belongs to a character or to a party (exactly one of both), and is an item of the
 * catalog or a free text (e.g. "Brief des Barons").
 */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "inventory_item")
public class InventoryItem {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_character_id")
    private PlayerCharacter playerCharacter;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "party_id")
    private Party party;

    @ManyToOne
    @JoinColumn(name = "item_id")
    private Item item;

    @Column(name = "custom_name")
    private String customName;

    @Column(nullable = false)
    private int quantity = 1;

    private String note;

    public String displayName() {
        return item != null ? item.getItemName() : customName;
    }
}
