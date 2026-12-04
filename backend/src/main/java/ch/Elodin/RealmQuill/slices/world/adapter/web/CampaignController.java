package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.CurrencyMode;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;
import ch.Elodin.RealmQuill.slices.world.usecase.CampaignInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldSetupInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldSetupRequest;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/campaigns")
public class CampaignController {

    private final CampaignInteractor campaignInteractor;
    private final WorldSetupInteractor worldSetupInteractor;

    public CampaignController(CampaignInteractor campaignInteractor, WorldSetupInteractor worldSetupInteractor) {
        this.campaignInteractor = campaignInteractor;
        this.worldSetupInteractor = worldSetupInteractor;
    }

    @GetMapping
    public List<Campaign> getAll() {
        return campaignInteractor.getAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Campaign> getById(@PathVariable int id) {
        return ResponseEntity.of(campaignInteractor.findById(id));
    }

    /** New world from the intro: name, optional description, first settlement and first party in one step. */
    @PostMapping
    public ResponseEntity<Campaign> create(@RequestBody WorldSetupRequest request) {
        return ResponseEntity.ok(worldSetupInteractor.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Campaign> update(@PathVariable int id, @RequestBody Campaign campaign) {
        return ResponseEntity.ok(campaignInteractor.rename(id, campaign.getCampaignName()));
    }

    /** Body {"timeOfDay": "MORNING" | "NOON" | "EVENING" | "NIGHT"}. */
    @PutMapping("/{id}/time-of-day")
    public ResponseEntity<Campaign> changeTimeOfDay(@PathVariable int id, @RequestBody TimeOfDayRequest request) {
        return ResponseEntity.ok(campaignInteractor.changeTimeOfDay(id, request.timeOfDay()));
    }

    /** Body of PUT /{id}/time-of-day. */
    public record TimeOfDayRequest(TimeOfDay timeOfDay) {
    }

    /** Body {"currencyMode": "COINS" | "GOLD_ONLY"}. */
    @PutMapping("/{id}/currency-mode")
    public ResponseEntity<Campaign> changeCurrencyMode(@PathVariable int id, @RequestBody CurrencyModeRequest request) {
        return ResponseEntity.ok(campaignInteractor.changeCurrencyMode(id, request.currencyMode()));
    }

    /** Body of PUT /{id}/currency-mode. */
    public record CurrencyModeRequest(CurrencyMode currencyMode) {
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable int id) {
        campaignInteractor.delete(id);
        return ResponseEntity.ok().build();
    }
}
