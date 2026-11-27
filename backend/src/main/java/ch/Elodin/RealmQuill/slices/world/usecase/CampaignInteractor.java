package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CampaignInteractor {

    private final CampaignGateway campaignGateway;
    private final CampaignStructureInitializer structureInitializer;

    public CampaignInteractor(CampaignGateway campaignGateway, CampaignStructureInitializer structureInitializer) {
        this.campaignGateway = campaignGateway;
        this.structureInitializer = structureInitializer;
    }

    public List<Campaign> getAll() {
        return campaignGateway.findAll();
    }

    public Optional<Campaign> findById(int id) {
        return campaignGateway.findById(id);
    }

    public Campaign create(Campaign campaign) {
        final Campaign saved = campaignGateway.save(campaign);
        structureInitializer.initializeStructure(saved);
        return saved;
    }

    public Campaign rename(int id, String campaignName) {
        return campaignGateway.modify(id, campaign -> campaign.setCampaignName(campaignName));
    }

    public void delete(int id) {
        campaignGateway.deleteById(id);
    }
}
