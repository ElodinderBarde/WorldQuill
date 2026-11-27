package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.framework.persistence.CampaignRepository;
import ch.Elodin.RealmQuill.slices.world.usecase.CampaignGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaCampaignGateway extends JpaEntityGateway<Campaign, Integer> implements CampaignGateway {

    private final CampaignRepository repository;

    public JpaCampaignGateway(CampaignRepository repository) {
        super(repository, Campaign.class);
        this.repository = repository;
    }

    @Override
    public List<Campaign> findByOwner(Long appUserId) {
        return repository.findByAppUserId(appUserId);
    }
}
