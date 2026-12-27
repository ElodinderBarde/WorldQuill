package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.CurrencyMode;
import ch.Elodin.RealmQuill.slices.world.entity.CurrencyUnit;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;
import ch.Elodin.RealmQuill.slices.world.usecase.CampaignInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldRemovalInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldSetupInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldSetupRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldRemovalPreviewDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/campaigns")
public class CampaignController {

    private final CampaignInteractor campaignInteractor;
    private final WorldSetupInteractor worldSetupInteractor;
    private final WorldRemovalInteractor worldRemovalInteractor;

    public CampaignController(CampaignInteractor campaignInteractor, WorldSetupInteractor worldSetupInteractor,
                              WorldRemovalInteractor worldRemovalInteractor) {
        this.campaignInteractor = campaignInteractor;
        this.worldSetupInteractor = worldSetupInteractor;
        this.worldRemovalInteractor = worldRemovalInteractor;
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

    /** Body {"currencyMode": "COINS" | "GOLD_ONLY" | "CUSTOM", "units": [{"code", "name", "copper"}]}; units optional. */
    @PutMapping("/{id}/currency-mode")
    public ResponseEntity<Campaign> changeCurrencyMode(@PathVariable int id, @RequestBody CurrencyModeRequest request) {
        return ResponseEntity.ok(campaignInteractor.changeCurrency(id, request.currencyMode(), request.units()));
    }

    /** Body of PUT /{id}/currency-mode. */
    public record CurrencyModeRequest(CurrencyMode currencyMode, List<CurrencyUnit> units) {
    }

    /** What the delete of the world takes along (numbers for the question before the delete). */
    @GetMapping("/{id}/removal-preview")
    public WorldRemovalPreviewDTO removalPreview(@PathVariable int id) {
        return worldRemovalInteractor.preview(id);
    }

    /** Deletes the world with everything in it (see WorldRemovalInteractor); 404 for a world of another user. */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable int id) {
        worldRemovalInteractor.remove(id);
        return ResponseEntity.noContent().build();
    }
}
