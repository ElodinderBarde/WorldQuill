package ch.Elodin.RealmQuill.slices.world.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.hibernate.annotations.Fetch;
import org.hibernate.annotations.FetchMode;
import org.hibernate.annotations.TenantId;

import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "location")
public class Location {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @ManyToOne
    @JoinColumn(name = "village_ID", unique = true)
    private Village village;
    @ManyToOne
    @JoinColumn(name = "city_ID", unique = true)
    private City city;
    @ManyToOne
    @JoinColumn(name = "site_id", unique = true)
    private Site site;
    // Own SELECT instead of a JOIN: Npc loads several places in one join; with these two references the join of
    // an NPC passed the MySQL limit of 61 tables (every GET /api/npcs/{id} failed with 500). Not LAZY:
    // toString() and the mappers read them outside a transaction (open-in-view is off).
    @ManyToOne
    @Fetch(FetchMode.SELECT)
    @JoinColumn(name = "battlemap_id", unique = true)
    private Battlemap battlemap;
    /** Place that a battlemap or a sub-place belongs to (PlaceAttachment, PlaceNesting); null for every other place. */
    @JsonIgnore
    @ManyToOne
    @Fetch(FetchMode.SELECT)
    @JoinColumn(name = "parent_location_id")
    private Location parentLocation;
    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "faction_id")
    private Faction faction;
    @ManyToOne
    @JoinColumn(name = "government_type_id")
    private GovernmentType governmentType;
    @Column(name = "settlement_reputation")
    private int settlementReputation;
    @ManyToOne
    @JoinColumn(name = "campaign_ID")
    private Campaign campaign;

    @Column (name = "location_map")
    private String locationMap;



    public String getLocationMap(){
        if(village != null) return village.getVillagemap();
        else if(city != null) return city.getCitymap();
        else return null;
    }
public void  setLocationMap(String locationMapUrl){
    if (city != null) locationMap = locationMapUrl;
    else if (village != null) locationMap = locationMapUrl;
    else {
        locationMap = null;
    }
}


    @Override
    public String toString() {
        if (city != null) return city.getCityName();
        if (village != null) return village.getName();
        if (site != null) return site.getName();
        if (battlemap != null) return battlemap.getName();
        return "Unbekannter Ort";
    }


    public String getLocationName() {
        if (locationMap != null) return locationMap;
        if (city != null) return city.getCityName();
        if (village != null) return village.getName();
        if (site != null) return site.getName();
        if (battlemap != null) return battlemap.getName();
        return "Keine Karte hinterlegt";
    }
}
