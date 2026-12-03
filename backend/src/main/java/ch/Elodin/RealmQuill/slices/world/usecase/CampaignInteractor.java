package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CampaignInteractor {

    private final CampaignGateway campaignGateway;

    public CampaignInteractor(CampaignGateway campaignGateway) {
        this.campaignGateway = campaignGateway;
    }

    public List<Campaign> getAll() {
        return campaignGateway.findAll();
    }

    public Optional<Campaign> findById(int id) {
        return campaignGateway.findById(id);
    }

    public Campaign rename(int id, String campaignName) {
        return campaignGateway.modify(id, campaign -> campaign.setCampaignName(campaignName));
    }

    /** Current time of day of the world; the game master moves it on during the session. */
    public Campaign changeTimeOfDay(int id, TimeOfDay timeOfDay) {
        if (timeOfDay == null) {
            throw new IllegalArgumentException("Die Tageszeit fehlt.");
        }
        return campaignGateway.modify(id, campaign -> campaign.setTimeOfDay(timeOfDay));
    }

    public void delete(int id) {
        campaignGateway.deleteById(id);
    }
}
