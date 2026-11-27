package ch.Elodin.RealmQuill.slices.world.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "currency_denomination")
public class CurrencyDenomination {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @ManyToOne
    @JoinColumn(name = "currency_id")
    private Currency currency;

    @Column(name = "position")
    private int position;   // Sortier-/Umrechnungsreihenfolge

    @Column(name = "name")
    private String name;    // z. B. "Gold", "Silber"

    @Column(name = "conversion_rate")
    private int conversionRate; // Umrechnung zur Basiseinheit, falls relevant
}