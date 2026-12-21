package ch.Elodin.RealmQuill.slices.gallery.framework.config;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.slices.gallery.adapter.persistence.CatalogImageSubjectCheck;
import ch.Elodin.RealmQuill.slices.gallery.usecase.GalleryClanRemoval;
import ch.Elodin.RealmQuill.slices.gallery.usecase.GalleryImageGateway;
import ch.Elodin.RealmQuill.slices.gallery.usecase.GalleryImageRemovalListener;
import ch.Elodin.RealmQuill.slices.gallery.usecase.GalleryInteractor;
import ch.Elodin.RealmQuill.slices.gallery.usecase.GalleryShopRemoval;
import ch.Elodin.RealmQuill.slices.gallery.usecase.GalleryWorldRemoval;
import ch.Elodin.RealmQuill.slices.gallery.usecase.ImageSubjectCheck;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.util.List;

/** Wiring of the gallery slice. */
@Configuration
public class GalleryConfig {

    @Bean
    public ImageSubjectCheck imageSubjectCheck(EntityGatewayCatalog catalog, SourceAccessInteractor sourceAccess) {
        return new CatalogImageSubjectCheck(catalog, sourceAccess);
    }

    @Bean
    public GalleryInteractor galleryInteractor(GalleryImageGateway gateway, ImageStorage imageStorage,
                                               ImageSubjectCheck subjectCheck,
                                               List<GalleryImageRemovalListener> removalListeners) {
        return new GalleryInteractor(gateway, imageStorage, subjectCheck, Clock.systemUTC(), removalListeners);
    }

    @Bean
    public GalleryClanRemoval galleryClanRemoval(GalleryInteractor gallery) {
        return new GalleryClanRemoval(gallery);
    }

    @Bean
    public GalleryWorldRemoval galleryWorldRemoval(GalleryInteractor gallery) {
        return new GalleryWorldRemoval(gallery);
    }

    @Bean
    public GalleryShopRemoval galleryShopRemoval(GalleryInteractor gallery) {
        return new GalleryShopRemoval(gallery);
    }
}
