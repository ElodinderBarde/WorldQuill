package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;

/** Creates the notes structure of a new campaign. The notes slice implements it. */
public interface CampaignStructureInitializer {

    void initializeStructure(Campaign campaign);
}
