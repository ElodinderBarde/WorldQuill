package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.usecase.CampaignInteractor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/campaigns")
public class CampaignController {

    private final CampaignInteractor campaignInteractor;

    public CampaignController(CampaignInteractor campaignInteractor) {
        this.campaignInteractor = campaignInteractor;
    }

    @GetMapping
    public List<Campaign> getAll() {
        return campaignInteractor.getAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Campaign> getById(@PathVariable int id) {
        return ResponseEntity.of(campaignInteractor.findById(id));
    }

    @PostMapping
    public ResponseEntity<Campaign> create(@RequestBody Campaign campaign) {
        return ResponseEntity.ok(campaignInteractor.create(campaign));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Campaign> update(@PathVariable int id, @RequestBody Campaign campaign) {
        return ResponseEntity.ok(campaignInteractor.rename(id, campaign.getCampaignName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable int id) {
        campaignInteractor.delete(id);
        return ResponseEntity.ok().build();
    }
}
