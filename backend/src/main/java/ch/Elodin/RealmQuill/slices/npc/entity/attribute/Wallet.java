package ch.Elodin.RealmQuill.slices.npc.entity.attribute;

import ch.Elodin.RealmQuill.slices.world.entity.Currency;
import ch.Elodin.RealmQuill.slices.world.entity.CurrencyDenomination;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "npc_wallet")
public class Wallet {
@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
@Column(name = "id")
private int id;

@Column(name = "value")
private int value;

@ManyToOne
@JoinColumn(name = "denomination_id")
private CurrencyDenomination denomination;

@ManyToOne
@JoinColumn(name = "currency")
private Currency currency;

}
