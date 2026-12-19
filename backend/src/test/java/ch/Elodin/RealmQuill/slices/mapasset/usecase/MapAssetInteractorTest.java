package ch.Elodin.RealmQuill.slices.mapasset.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.slices.map.entity.MapType;
import ch.Elodin.RealmQuill.slices.map.usecase.InMemoryMapFileStorage;
import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetFileType;
import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetSection;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.model.AssetDataRequest;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.model.MapAssetDTO;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.model.SystemAssetDefinition;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class MapAssetInteractorTest {

    private static final long USER = 1L;
    private static final long OTHER_USER = 2L;
    private static final long MAX_BYTES = 10_000;
    private static final byte[] SVG = svg("#fff");
    private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0};

    private final InMemoryMapAssetGateway gateway = new InMemoryMapAssetGateway();
    private final InMemoryMapFileStorage storage = new InMemoryMapFileStorage();
    private long currentUser = USER;
    private MapAssetInteractor interactor;

    @BeforeEach
    void setUp() {
        interactor = new MapAssetInteractor(gateway, storage, new SvgSanitizer(), (content, type) -> Optional.empty(),
                () -> currentUser, Clock.fixed(Instant.parse("2026-12-10T10:00:00Z"), ZoneOffset.UTC), MAX_BYTES);
    }

    @Test
    void uploadStoresAnOwnAssetWithRevisionOne() {
        final MapAssetDTO asset = interactor.upload(data("Haus", AssetSection.BUILDING, Set.of(MapType.VILLAGE)), PNG);

        assertThat(asset.own()).isTrue();
        assertThat(asset.revision()).isEqualTo(1);
        assertThat(asset.fileType()).isEqualTo(AssetFileType.PNG);
        assertThat(interactor.file(asset.id(), null).content()).isEqualTo(PNG);
    }

    @Test
    void uploadRefusesUnknownFormatsAndLargeFiles() {
        assertThatThrownBy(() -> interactor.upload(data("X", AssetSection.DECO, Set.of()), "hello".getBytes(StandardCharsets.UTF_8)))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> interactor.upload(data("X", AssetSection.DECO, Set.of()), new byte[(int) MAX_BYTES + 1]))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void uploadRefusesInvalidSizes() {
        final AssetDataRequest wrong = new AssetDataRequest("Palast", AssetSection.BUILDING, null, Set.of(), Set.of(),
                30, 10, 4, 4, null, null, null);

        assertThatThrownBy(() -> interactor.upload(wrong, SVG)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void replaceFileCreatesANewRevisionAndKeepsTheOld() {
        final MapAssetDTO asset = interactor.upload(data("Baum", AssetSection.DECO, Set.of()), SVG);

        final MapAssetDTO replaced = interactor.replaceFile(asset.id(), svg("#000"));

        assertThat(replaced.id()).isEqualTo(asset.id());
        assertThat(replaced.revision()).isEqualTo(2);
        assertThat(new String(interactor.file(asset.id(), 1).content(), StandardCharsets.UTF_8)).contains("#fff");
        assertThat(new String(interactor.file(asset.id(), null).content(), StandardCharsets.UTF_8)).contains("#000");
    }

    @Test
    void listFiltersByMapTypeAndShowsOnlyVisibleAssets() {
        interactor.upload(data("Dorfhaus", AssetSection.BUILDING, Set.of(MapType.VILLAGE)), SVG);
        interactor.upload(data("Fass", AssetSection.DECO, Set.of()), SVG);
        currentUser = OTHER_USER;
        interactor.upload(data("Fremd", AssetSection.DECO, Set.of()), SVG);
        currentUser = USER;

        assertThat(interactor.list(MapType.INTERIOR, null)).extracting(MapAssetDTO::name).containsExactly("Fass");
        assertThat(interactor.list(null, null)).extracting(MapAssetDTO::name).containsExactlyInAnyOrder("Dorfhaus", "Fass");
    }

    @Test
    void savedOrderSortsTheSection() {
        final MapAssetDTO a = interactor.upload(data("A", AssetSection.DECO, Set.of()), SVG);
        final MapAssetDTO b = interactor.upload(data("B", AssetSection.DECO, Set.of()), SVG);

        interactor.saveOrder(AssetSection.DECO, List.of(b.id(), a.id()));

        assertThat(interactor.list(null, AssetSection.DECO)).extracting(MapAssetDTO::name).containsExactly("B", "A");
        assertThatThrownBy(() -> interactor.saveOrder(AssetSection.BUILDING, List.of(a.id())))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void systemAssetImportCreatesRevisionOnlyWhenTheFileChanges() {
        final SystemAssetDefinition definition = new SystemAssetDefinition("well", "well.svg",
                data("Brunnen", AssetSection.STRUCTURE, Set.of()));

        assertThat(interactor.importSystemAsset(definition, SVG)).isTrue();
        assertThat(interactor.importSystemAsset(definition, SVG)).isFalse();
        assertThat(interactor.importSystemAsset(definition, svg("#123"))).isTrue();

        final MapAssetDTO asset = interactor.list(null, null).getFirst();
        assertThat(asset.own()).isFalse();
        assertThat(asset.revision()).isEqualTo(2);
        assertThat(asset.key()).isEqualTo("system-well");
    }

    @Test
    void systemAssetMissingInTheManifestIsHiddenButStaysLoadable() {
        interactor.importSystemAsset(new SystemAssetDefinition("well", "well.svg",
                data("Brunnen", AssetSection.STRUCTURE, Set.of())), SVG);
        interactor.importSystemAsset(new SystemAssetDefinition("marker", "marker.svg",
                data("Markierung", AssetSection.DECO, Set.of())), SVG);
        final long markerId = interactor.list(null, AssetSection.DECO).getFirst().id();

        assertThat(interactor.retireMissingSystemAssets(Set.of("well"))).isEqualTo(1);
        assertThat(interactor.retireMissingSystemAssets(Set.of("well"))).isZero();

        assertThat(interactor.list(null, null)).extracting(MapAssetDTO::name).containsExactly("Brunnen");
        assertThat(interactor.file(markerId, null)).isNotNull();

        // Back in the manifest: visible again.
        interactor.importSystemAsset(new SystemAssetDefinition("marker", "marker.svg",
                data("Markierung", AssetSection.DECO, Set.of())), SVG);
        assertThat(interactor.list(null, null)).hasSize(2);
    }

    @Test
    void systemAssetsAndForeignAssetsCannotBeChanged() {
        interactor.importSystemAsset(new SystemAssetDefinition("well", "well.svg",
                data("Brunnen", AssetSection.STRUCTURE, Set.of())), SVG);
        final long systemId = interactor.list(null, null).getFirst().id();
        final MapAssetDTO own = interactor.upload(data("Mein", AssetSection.DECO, Set.of()), SVG);
        currentUser = OTHER_USER;

        assertThatThrownBy(() -> interactor.delete(systemId)).isInstanceOf(ForbiddenException.class);
        assertThatThrownBy(() -> interactor.delete(own.id())).isInstanceOf(ForbiddenException.class);
        assertThatThrownBy(() -> interactor.file(own.id(), null)).isInstanceOf(ForbiddenException.class);
    }

    @Test
    void deleteRemovesAllFiles() {
        final MapAssetDTO asset = interactor.upload(data("Baum", AssetSection.DECO, Set.of()), SVG);
        interactor.replaceFile(asset.id(), svg("#000"));

        interactor.delete(asset.id());

        assertThat(storage.size()).isZero();
    }

    @Test
    void brushesGetADefaultSpacingOtherSectionsNone() {
        final MapAssetDTO brush = interactor.upload(data("Pinsel", AssetSection.BRUSH, Set.of()), SVG);
        final MapAssetDTO tree = interactor.upload(data("Baum", AssetSection.DECO, Set.of()), SVG);

        assertThat(brush.brushSpacing()).isNotNull();
        assertThat(tree.brushSpacing()).isNull();
    }

    @Test
    void onlyBrushesKeepPressureFactorsInsideZeroToOne() {
        final MapAssetDTO brush = interactor.upload(new AssetDataRequest("Kreide", AssetSection.BRUSH, "Import", Set.of(),
                Set.of(), 0.1, 50, 1, 1, 0.1, null, null, 0.3, 0.6), SVG);
        final MapAssetDTO tree = interactor.upload(new AssetDataRequest("Baum", AssetSection.DECO, "Standard", Set.of(),
                Set.of(), 1, 10, 2, 2, null, null, null, 0.3, 0.6), SVG);

        assertThat(brush.brushPressureSize()).isEqualTo(0.3);
        assertThat(brush.brushPressureOpacity()).isEqualTo(0.6);
        assertThat(tree.brushPressureSize()).isNull();
        assertThatThrownBy(() -> interactor.upload(new AssetDataRequest("Kreide", AssetSection.BRUSH, "Import", Set.of(),
                Set.of(), 0.1, 50, 1, 1, 0.1, null, null, 1.5, null), SVG)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void buildingFlagIsKeptAndChecked() {
        final AssetDataRequest tavern = new AssetDataRequest("Taverne", AssetSection.BUILDING, "Standard", Set.of(),
                Set.of(), 8, 20, 6, 4, null, " taverne ", null);
        final AssetDataRequest wrong = new AssetDataRequest("Taverne", AssetSection.BUILDING, "Standard", Set.of(),
                Set.of(), 8, 20, 6, 4, null, "Taverne!", null);

        assertThat(interactor.upload(tavern, SVG).buildingFlag()).isEqualTo("taverne");
        assertThatThrownBy(() -> interactor.upload(wrong, SVG)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void subcategoryIsKeptAndChecked() {
        final AssetDataRequest chair = new AssetDataRequest("Stuhl", AssetSection.INTERIOR, "Standard", Set.of(),
                Set.of(), 0.4, 0.6, 1, 1, null, null, " stuehle ");
        final AssetDataRequest none = new AssetDataRequest("Stuhl", AssetSection.INTERIOR, "Standard", Set.of(),
                Set.of(), 0.4, 0.6, 1, 1, null, null, " ");
        final AssetDataRequest wrong = new AssetDataRequest("Stuhl", AssetSection.INTERIOR, "Standard", Set.of(),
                Set.of(), 0.4, 0.6, 1, 1, null, null, "Stühle");

        assertThat(interactor.upload(chair, SVG).subcategory()).isEqualTo("stuehle");
        assertThat(interactor.upload(none, SVG).subcategory()).isNull();
        assertThatThrownBy(() -> interactor.upload(wrong, SVG)).isInstanceOf(IllegalArgumentException.class);
    }

    private static AssetDataRequest data(String name, AssetSection section, Set<MapType> mapTypes) {
        return new AssetDataRequest(name, section, "Standard", mapTypes, Set.of(), 1, 10, 2, 2, null, null, null);
    }

    private static byte[] svg(String colour) {
        return ("<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"10\" height=\"10\"><rect fill=\"" + colour
                + "\" width=\"10\" height=\"10\"/></svg>").getBytes(StandardCharsets.UTF_8);
    }
}
