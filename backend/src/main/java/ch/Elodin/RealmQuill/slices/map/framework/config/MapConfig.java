package ch.Elodin.RealmQuill.slices.map.framework.config;

import ch.Elodin.RealmQuill.slices.shop.usecase.ShopStockInteractor;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.map.adapter.persistence.JdbcBuildingAssets;
import ch.Elodin.RealmQuill.slices.map.adapter.persistence.JpaPublicationLinkGateway;
import ch.Elodin.RealmQuill.core.usecase.transaction.UnitOfWork;
import ch.Elodin.RealmQuill.slices.job.usecase.BackgroundJobInteractor;
import ch.Elodin.RealmQuill.slices.family.usecase.FamilyTreeInteractor;
import ch.Elodin.RealmQuill.slices.map.adapter.publication.GeneratedHouseholds;
import ch.Elodin.RealmQuill.slices.map.adapter.publication.GeneratedShopStaff;
import ch.Elodin.RealmQuill.slices.map.adapter.publication.SettlementDayRoutineRules;
import ch.Elodin.RealmQuill.slices.map.usecase.InhabitantPorts;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcDayRoutineInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGateway;
import ch.Elodin.RealmQuill.slices.settlement.usecase.DayRoutineRuleInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.MapLayerGateway;
import jakarta.persistence.EntityManager;
import java.util.Random;
import ch.Elodin.RealmQuill.slices.map.adapter.publication.MapPublicationJob;
import ch.Elodin.RealmQuill.slices.map.adapter.publication.QueuedMapPublication;
import ch.Elodin.RealmQuill.slices.map.adapter.publication.RealmQuillPlaceShops;
import ch.Elodin.RealmQuill.slices.map.adapter.publication.WorldPlaceMarkers;
import ch.Elodin.RealmQuill.slices.map.framework.persistence.PublicationLinkRepository;
import ch.Elodin.RealmQuill.slices.map.usecase.MapPublication;
import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcDraftMapper;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGeneratorInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcWriteInteractor;
import ch.Elodin.RealmQuill.slices.settlement.usecase.SettlementRuleInteractor;
import ch.Elodin.RealmQuill.slices.settlement.usecase.ShopTypeCatalog;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.MapMarkerGateway;
import ch.Elodin.RealmQuill.slices.world.usecase.MapMarkerInteractor;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import ch.Elodin.RealmQuill.slices.map.framework.storage.FileSystemMapFileStorage;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.map.adapter.persistence.CurrentUserMapOwnerProvider;
import ch.Elodin.RealmQuill.slices.map.adapter.persistence.JdbcMapPlaceDirectory;
import ch.Elodin.RealmQuill.slices.map.usecase.DrawnMapGateway;
import ch.Elodin.RealmQuill.slices.map.usecase.DrawnMapInteractor;
import ch.Elodin.RealmQuill.slices.map.usecase.MapWorldRemoval;
import ch.Elodin.RealmQuill.slices.map.usecase.ShopInteriors;
import ch.Elodin.RealmQuill.slices.map.usecase.MapFileStorage;
import ch.Elodin.RealmQuill.slices.map.usecase.MapOwnerProvider;
import ch.Elodin.RealmQuill.slices.map.usecase.MapPlaceDirectory;
import ch.Elodin.RealmQuill.slices.map.usecase.MapPreviewStore;
import ch.Elodin.RealmQuill.slices.map.usecase.MapRenderStore;
import ch.Elodin.RealmQuill.slices.map.usecase.MapRenders;
import ch.Elodin.RealmQuill.slices.map.adapter.persistence.JpaMapRenderGateway;
import ch.Elodin.RealmQuill.slices.map.framework.persistence.DrawnMapRenderLayerRepository;
import ch.Elodin.RealmQuill.slices.map.usecase.MapPublishListener;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

import java.nio.file.Path;
import java.time.Clock;

/** Wiring of the map slice. The publish listener is still a stub: phase 4 (buildings, shops, flags) follows. */
@Configuration
public class MapConfig {

    @Bean
    public MapOwnerProvider mapOwnerProvider(CurrentUserGateway currentUser) {
        return new CurrentUserMapOwnerProvider(currentUser);
    }

    @Bean
    public MapPlaceDirectory mapPlaceDirectory(JdbcTemplate jdbc, MapOwnerProvider owner) {
        return new JdbcMapPlaceDirectory(jdbc, owner);
    }

    /** RealmQuill has no Clock bean yet; the map, asset and settlement slices need one for testable time stamps. */
    @Bean
    @ConditionalOnMissingBean(Clock.class)
    public Clock clock() {
        return Clock.systemUTC();
    }

    /** Phase 4: markers, shops and staff from the building stamps of a published map (see MapPublication). */
    @Bean
    public MapPublication mapPublication(JdbcTemplate jdbc, MapMarkerInteractor markerInteractor,
                                         MapMarkerGateway markerGateway, EntityGatewayCatalog gatewayCatalog,
                                         ShopInteractor shopInteractor, ShopTypeCatalog shopTypeCatalog,
                                         SettlementRuleInteractor settlement, NpcGeneratorInteractor npcGenerator,
                                         NpcDraftMapper npcDraftMapper, NpcWriteInteractor npcWriter,
                                         PublicationLinkRepository links, MapPlaceDirectory places,
                                         MapLayerGateway layers, InhabitantPorts inhabitants, ShopStockInteractor stock) {
        return new MapPublication(new JdbcBuildingAssets(new NamedParameterJdbcTemplate(jdbc)),
                new WorldPlaceMarkers(markerInteractor, markerGateway, gatewayCatalog, layers),
                new RealmQuillPlaceShops(shopInteractor, shopTypeCatalog, settlement, gatewayCatalog, jdbc, stock),
                new GeneratedShopStaff(npcGenerator, npcDraftMapper, npcWriter),
                new JpaPublicationLinkGateway(links), places, inhabitants);
    }

    /** Households in the dwellings of a published map, day routines (settlement rules) and travellers. */
    @Bean
    public InhabitantPorts mapInhabitantPorts(JdbcTemplate jdbc, NpcGeneratorInteractor npcGenerator, NpcDraftMapper npcDraftMapper,
                                              NpcWriteInteractor npcWriter, FamilyTreeInteractor family,
                                              NpcDayRoutineInteractor dayRoutines, NpcGateway npcGateway,
                                              EntityGatewayCatalog gatewayCatalog, EntityManager entityManager,
                                              DayRoutineRuleInteractor routineRules) {
        return new InhabitantPorts(new JdbcBuildingAssets(new NamedParameterJdbcTemplate(jdbc)),
                new GeneratedHouseholds(npcGenerator, npcDraftMapper, npcWriter, family, dayRoutines, npcGateway, gatewayCatalog,
                        jdbc, entityManager),
                // java.util.Random is thread-safe: several publication jobs share this bean.
                new SettlementDayRoutineRules(routineRules), new Random());
    }

    /** The work of a publication runs as background job (slice job), in pieces of a few buildings. */
    @Bean
    public MapPublicationJob mapPublicationJob(DrawnMapGateway gateway, MapOwnerProvider ownerProvider,
                                               MapPublication publication, UnitOfWork unitOfWork) {
        return new MapPublicationJob(gateway, ownerProvider, publication, unitOfWork);
    }

    @Bean
    public MapPublishListener mapPublishListener(BackgroundJobInteractor jobs) {
        return new QueuedMapPublication(jobs);
    }

    @Bean
    public MapFileStorage mapFileStorage(@Value("${app.maps.files-directory}") String directory) {
        return new FileSystemMapFileStorage(Path.of(directory));
    }

    @Bean
    public MapPreviewStore mapPreviewStore(MapFileStorage storage) {
        return new MapPreviewStore(storage);
    }

    @Bean
    public MapRenders mapRenders(DrawnMapRenderLayerRepository layers, MapFileStorage storage) {
        return new MapRenders(new JpaMapRenderGateway(layers), new MapRenderStore(storage));
    }

    @Bean
    public DrawnMapInteractor drawnMapInteractor(DrawnMapGateway gateway, MapOwnerProvider ownerProvider,
                                                 MapPlaceDirectory placeDirectory, MapPublishListener publishListener,
                                                 MapPreviewStore previewStore, MapRenders renders, Clock clock,
                                                 @Value("${app.maps.max-document-chars}") long maxDocumentChars) {
        return new DrawnMapInteractor(gateway, ownerProvider, placeDirectory, publishListener, previewStore, renders, clock,
                maxDocumentChars);
    }

    @Bean
    public MapWorldRemoval mapWorldRemoval(DrawnMapInteractor maps) {
        return new MapWorldRemoval(maps);
    }

    @Bean
    public ShopInteriors shopInteriors(DrawnMapGateway gateway, PublicationLinkRepository links, MapOwnerProvider ownerProvider,
                                       DrawnMapInteractor maps) {
        return new ShopInteriors(gateway, new JpaPublicationLinkGateway(links), ownerProvider, maps);
    }
}
