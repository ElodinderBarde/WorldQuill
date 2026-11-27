package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CampaignInteractor {

    private final CampaignGateway campaignGateway;
    private final CampaignStructureInitializer structureInitializer;
    private final CurrentUserGateway currentUserGateway;

    public CampaignInteractor(CampaignGateway campaignGateway, CampaignStructureInitializer structureInitializer,
                              CurrentUserGateway currentUserGateway) {
        this.campaignGateway = campaignGateway;
        this.structureInitializer = structureInitializer;
        this.currentUserGateway = currentUserGateway;
    }

    public List<Campaign> getAll() {
        return campaignGateway.findAll();
    }

    public Optional<Campaign> findById(int id) {
        return campaignGateway.findById(id);
    }

    /** The new campaign always belongs to the current user, whatever the request says. */
    public Campaign create(Campaign campaign) {
        campaign.setAppUserId(currentUserGateway.currentUser().getId());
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
