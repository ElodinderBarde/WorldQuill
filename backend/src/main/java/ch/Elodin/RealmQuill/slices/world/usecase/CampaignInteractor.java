package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.CurrencyMode;
import ch.Elodin.RealmQuill.slices.world.entity.CurrencyUnit;
import ch.Elodin.RealmQuill.slices.world.entity.CurrencyUnits;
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

    /**
     * How the world shows prices (coins, gold only or own units). The stored prices do not change.
     * units null keeps the own units; CUSTOM needs at least one unit.
     */
    public Campaign changeCurrency(int id, CurrencyMode currencyMode, List<CurrencyUnit> units) {
        if (currencyMode == null) {
            throw new IllegalArgumentException("Die Währungsart fehlt.");
        }
        return campaignGateway.modify(id, campaign -> {
            if (units != null) {
                campaign.setCurrencyUnits(units.isEmpty() ? List.of() : CurrencyUnits.validated(units));
            }
            if (currencyMode == CurrencyMode.CUSTOM && campaign.getCurrencyUnits().isEmpty()) {
                throw new IllegalArgumentException("Eine eigene Währung braucht mindestens eine Einheit.");
            }
            campaign.setCurrencyMode(currencyMode);
        });
    }
}
