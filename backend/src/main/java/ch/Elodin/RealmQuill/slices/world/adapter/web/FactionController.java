package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.world.entity.Faction;

import ch.Elodin.RealmQuill.slices.clan.entity.Clan;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Comparator;
import java.util.List;

/** Factions of the user over all campaigns and the faction of a clan (reputation page). */
@RestController
@RequestMapping("/api/factions")
public class FactionController {

    /** kind: POLITICAL or RELIGIOUS. */
    public record FactionDTO(int id, String name, String kind, Integer campaignId, Integer coreClanId) {
    }

    /** Body of PUT /api/factions/clans/{clanId}: factionId null = the clan belongs to no faction. */
    public record ClanFactionRequest(Integer factionId) {
    }

    private final EntityGatewayCatalog gatewayCatalog;

    public FactionController(EntityGatewayCatalog gatewayCatalog) {
        this.gatewayCatalog = gatewayCatalog;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<FactionDTO> getAll() {
        return gatewayCatalog.<Faction, Integer>gatewayFor(Faction.class).findAll().stream()
                .sorted(Comparator.comparing(Faction::getName, String.CASE_INSENSITIVE_ORDER))
                .map(faction -> new FactionDTO(faction.getId(), faction.getName(), faction.getKind().name(),
                        faction.getCampaign() == null ? null : faction.getCampaign().getId(),
                        faction.getCoreClan() == null ? null : faction.getCoreClan().getId()))
                .toList();
    }

    /**
     * Places the clan under a faction (or under none). A clan that was the core of another faction loses this role,
     * because a core clan always belongs to its faction.
     */
    @PutMapping("/clans/{clanId}")
    @Transactional
    public ResponseEntity<Void> assignClan(@PathVariable int clanId, @RequestBody ClanFactionRequest request) {
        final Clan clan = gatewayCatalog.<Clan, Integer>gatewayFor(Clan.class).getById(clanId);
        final Faction faction = request.factionId() == null ? null
                : gatewayCatalog.<Faction, Integer>gatewayFor(Faction.class).getById(request.factionId());
        gatewayCatalog.<Faction, Integer>gatewayFor(Faction.class).findAll().stream()
                .filter(other -> other.getCoreClan() != null && other.getCoreClan().getId() == clanId && other != faction)
                .forEach(other -> other.setCoreClan(null));
        clan.setFaction(faction);
        gatewayCatalog.<Clan, Integer>gatewayFor(Clan.class).save(clan);
        return ResponseEntity.noContent().build();
    }
}
