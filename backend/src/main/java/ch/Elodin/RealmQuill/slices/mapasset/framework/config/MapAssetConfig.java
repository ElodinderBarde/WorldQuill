package ch.Elodin.RealmQuill.slices.mapasset.framework.config;

import ch.Elodin.RealmQuill.slices.map.usecase.MapFileStorage;
import ch.Elodin.RealmQuill.slices.map.usecase.MapOwnerProvider;
import ch.Elodin.RealmQuill.slices.mapasset.framework.image.ImageIoThumbnailMaker;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.AssetThumbnailMaker;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.MapAssetGateway;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.MapAssetInteractor;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.SvgSanitizer;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration
public class MapAssetConfig {

    @Bean
    public SvgSanitizer svgSanitizer() {
        return new SvgSanitizer();
    }

    @Bean
    public AssetThumbnailMaker assetThumbnailMaker() {
        return new ImageIoThumbnailMaker();
    }

    @Bean
    public MapAssetInteractor mapAssetInteractor(MapAssetGateway gateway, MapFileStorage storage, SvgSanitizer svgSanitizer,
                                                 AssetThumbnailMaker thumbnailMaker, MapOwnerProvider ownerProvider,
                                                 Clock clock, @Value("${app.maps.max-asset-bytes}") long maxAssetBytes) {
        return new MapAssetInteractor(gateway, storage, svgSanitizer, thumbnailMaker, ownerProvider, clock, maxAssetBytes);
    }

    /** Switch app.maps.seed-system-assets=false: tests start without the import. */
    @Bean
    @ConditionalOnProperty(name = "app.maps.seed-system-assets", havingValue = "true", matchIfMissing = true)
    public SystemAssetSeeder systemAssetSeeder(MapAssetInteractor assets, ObjectMapper objectMapper) {
        return new SystemAssetSeeder(assets, objectMapper);
    }
}
