package ch.Elodin.RealmQuill.slices.mapasset.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.map.entity.MapType;
import ch.Elodin.RealmQuill.slices.map.usecase.MapFileStorage;
import ch.Elodin.RealmQuill.slices.map.usecase.MapOwnerProvider;
import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetFileType;
import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetRules;
import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetSection;
import ch.Elodin.RealmQuill.slices.mapasset.entity.Biome;
import ch.Elodin.RealmQuill.slices.mapasset.entity.MapAsset;
import ch.Elodin.RealmQuill.slices.mapasset.entity.MapAssetRevision;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.model.AssetDataRequest;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.model.AssetFile;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.model.MapAssetDTO;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.model.SystemAssetDefinition;
import org.springframework.transaction.annotation.Transactional;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Clock;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Asset library: system assets (owner null) and own assets of the user. System files and uploads run through the
 * same import: format check from the content, SVG cleaning, file storage, thumbnail, revision.
 */
public class MapAssetInteractor {

    private static final String ENTITY_NAME = "Asset";
    /** Start of the logical key of an own asset; the backup gives an imported asset a new key with it. */
    public static final String USER_KEY_PREFIX = "user-";
    private static final String SYSTEM_KEY_PREFIX = "system-";
    // Own assets without a saved place come after the sorted ones, then by name.
    private static final int UNSORTED = Integer.MAX_VALUE;

    private final MapAssetGateway gateway;
    private final MapFileStorage storage;
    private final SvgSanitizer svgSanitizer;
    private final AssetThumbnailMaker thumbnailMaker;
    private final MapOwnerProvider ownerProvider;
    private final Clock clock;
    private final long maxAssetBytes;

    public MapAssetInteractor(MapAssetGateway gateway, MapFileStorage storage, SvgSanitizer svgSanitizer,
                              AssetThumbnailMaker thumbnailMaker, MapOwnerProvider ownerProvider, Clock clock,
                              long maxAssetBytes) {
        this.gateway = gateway;
        this.storage = storage;
        this.svgSanitizer = svgSanitizer;
        this.thumbnailMaker = thumbnailMaker;
        this.ownerProvider = ownerProvider;
        this.clock = clock;
        this.maxAssetBytes = maxAssetBytes;
    }

    /** Library for the user, in the user's order. mapType null = all; section null = all sections. */
    @Transactional(readOnly = true)
    public List<MapAssetDTO> list(MapType mapType, AssetSection section) {
        final long userId = ownerProvider.currentUserId();
        final Map<Long, Integer> order = gateway.sortOrderOf(userId);
        return gateway.findVisibleFor(userId).stream()
                .filter(asset -> asset.fits(mapType))
                .filter(asset -> section == null || asset.getSection() == section)
                .filter(asset -> asset.getCurrentRevision() != null)
                .filter(asset -> !asset.isRetired())
                .sorted(Comparator.comparingInt((MapAsset asset) -> order.getOrDefault(asset.getId(), UNSORTED))
                        .thenComparing(MapAsset::getName, String.CASE_INSENSITIVE_ORDER))
                .map(asset -> toDto(asset, userId))
                .toList();
    }

    @Transactional
    public MapAssetDTO upload(AssetDataRequest data, byte[] content) {
        final long userId = ownerProvider.currentUserId();
        final MapAsset asset = new MapAsset();
        asset.setLogicalKey(USER_KEY_PREFIX + UUID.randomUUID());
        asset.setOwnerId(userId);
        asset.setCreatedAt(clock.instant());
        applyData(asset, data);
        final PreparedFile file = prepare(content);
        final MapAsset saved = gateway.save(asset);
        addRevision(saved, file, 1);
        return toDto(saved, userId);
    }

    /** New file for an own asset: a new revision; the logical key and all uses on maps stay. */
    @Transactional
    public MapAssetDTO replaceFile(long id, byte[] content) {
        final MapAsset asset = ownAsset(id);
        final PreparedFile file = prepare(content);
        addRevision(asset, file, nextRevisionNumber(asset));
        return toDto(asset, ownerProvider.currentUserId());
    }

    @Transactional
    public MapAssetDTO update(long id, AssetDataRequest data) {
        final MapAsset asset = ownAsset(id);
        applyData(asset, data);
        return toDto(gateway.save(asset), ownerProvider.currentUserId());
    }

    /** Deletes an own asset with all files. Maps that use it show a placeholder. */
    @Transactional
    public void delete(long id) {
        final MapAsset asset = ownAsset(id);
        final List<MapAssetRevision> revisions = gateway.revisionsOf(id);
        asset.setCurrentRevision(null);
        gateway.delete(asset);
        revisions.forEach(revision -> {
            storage.delete(revision.getFileKey());
            storage.delete(revision.getThumbnailKey());
        });
    }

    /** File of the current revision, or of an older revision when revisionNumber is given. */
    @Transactional(readOnly = true)
    public AssetFile file(long id, Integer revisionNumber) {
        final MapAssetRevision revision = visibleRevision(id, revisionNumber);
        final byte[] content = storage.load(revision.getFileKey())
                .orElseThrow(() -> new NotFoundException("Assetdatei", id));
        return new AssetFile(content, revision.getFileType(), revision.getContentHash());
    }

    /** Thumbnail; the original file when no thumbnail exists. */
    @Transactional(readOnly = true)
    public AssetFile thumbnail(long id) {
        final MapAssetRevision revision = visibleRevision(id, null);
        if (revision.getThumbnailKey() == null) {
            return file(id, null);
        }
        final byte[] content = storage.load(revision.getThumbnailKey())
                .orElseThrow(() -> new NotFoundException("Vorschaubild", id));
        return new AssetFile(content, AssetFileType.PNG, revision.getContentHash() + "-t");
    }

    @Transactional
    public void saveOrder(AssetSection section, List<Long> assetIds) {
        final long userId = ownerProvider.currentUserId();
        Objects.requireNonNull(section, "section");
        final boolean allVisible = assetIds.stream().allMatch(id -> gateway.findById(id)
                .filter(asset -> isVisible(asset, userId) && asset.getSection() == section).isPresent());
        if (!allVisible || assetIds.stream().distinct().count() != assetIds.size()) {
            throw new IllegalArgumentException("Die Reihenfolge enthält unbekannte oder doppelte Assets.");
        }
        gateway.replaceSortOrder(userId, section, assetIds);
    }

    /**
     * Import of a shipped system asset (seeder). New key: new asset. Changed file: new revision, so existing maps
     * show the new graphic. The data of the manifest always wins: the user cannot change system assets.
     * Returns true when something changed.
     */
    @Transactional
    public boolean importSystemAsset(SystemAssetDefinition definition, byte[] content) {
        final String key = SYSTEM_KEY_PREFIX + definition.key();
        final PreparedFile file = prepare(content);
        final MapAsset asset = gateway.findByLogicalKey(key).orElseGet(() -> newSystemAsset(key));
        applyData(asset, definition.data());
        asset.setRetired(false);
        final MapAsset saved = gateway.save(asset);
        final MapAssetRevision current = saved.getCurrentRevision();
        if (current != null && current.getContentHash().equals(file.hash())) {
            return false;
        }
        addRevision(saved, file, current == null ? 1 : nextRevisionNumber(saved));
        return true;
    }

    /**
     * Retires the system assets that the manifest no longer lists: the library hides them, maps keep them.
     * Returns the number of newly retired assets.
     */
    @Transactional
    public long retireMissingSystemAssets(Set<String> manifestKeys) {
        final Set<String> keys = manifestKeys.stream().map(key -> SYSTEM_KEY_PREFIX + key).collect(Collectors.toSet());
        return gateway.findSystemAssets().stream()
                .filter(asset -> !asset.isRetired() && !keys.contains(asset.getLogicalKey()))
                .peek(asset -> asset.setRetired(true))
                .map(gateway::save)
                .count();
    }

    private MapAsset newSystemAsset(String key) {
        final MapAsset asset = new MapAsset();
        asset.setLogicalKey(key);
        asset.setCreatedAt(clock.instant());
        return asset;
    }

    private void applyData(MapAsset asset, AssetDataRequest data) {
        if (data.section() == null) {
            throw new IllegalArgumentException("Das Asset braucht eine Sektion.");
        }
        AssetRules.requireValidSizes(data.sizeMinMeters(), data.sizeMaxMeters());
        AssetRules.requireValidFootprint(data.footprintCellsWide(), data.footprintCellsHigh());
        asset.setName(AssetRules.validName(data.name()));
        asset.setSection(data.section());
        asset.setStyle(AssetRules.validStyle(data.style()));
        asset.setSizeMinMeters(data.sizeMinMeters());
        asset.setSizeMaxMeters(data.sizeMaxMeters());
        asset.setFootprintCellsWide(data.footprintCellsWide());
        asset.setFootprintCellsHigh(data.footprintCellsHigh());
        asset.setBrushSpacing(AssetRules.brushSpacing(data.section(), data.brushSpacing()));
        asset.setBuildingFlag(AssetRules.validBuildingFlag(data.buildingFlag()));
        asset.setSubcategory(AssetRules.validSubcategory(data.subcategory()));
        asset.setMapTypes(copyOf(data.mapTypes(), MapType.class));
        asset.setBiomes(copyOf(data.biomes(), Biome.class));
    }

    private static <E extends Enum<E>> Set<E> copyOf(Set<E> values, Class<E> type) {
        return values == null || values.isEmpty() ? EnumSet.noneOf(type) : EnumSet.copyOf(values);
    }

    /** Checks size and format and cleans an SVG. Nothing is stored yet. */
    private PreparedFile prepare(byte[] content) {
        if (content == null || content.length == 0) {
            throw new IllegalArgumentException("Die Datei ist leer.");
        }
        if (content.length > maxAssetBytes) {
            throw new IllegalArgumentException("Die Datei ist grösser als " + maxAssetBytes / (1024 * 1024) + " MB.");
        }
        final AssetFileType type = AssetFileType.ofContent(content)
                .orElseThrow(() -> new IllegalArgumentException("Erlaubt sind SVG, PNG und WebP."));
        final byte[] stored = type == AssetFileType.SVG ? svgSanitizer.sanitize(content) : content;
        return new PreparedFile(stored, type, sha256(stored));
    }

    private void addRevision(MapAsset asset, PreparedFile file, int number) {
        final MapAssetRevision revision = new MapAssetRevision();
        revision.setAsset(asset);
        revision.setNumber(number);
        revision.setFileType(file.type());
        revision.setContentHash(file.hash());
        revision.setFileKey(storage.store(file.content(), file.type().fileExtension()));
        revision.setThumbnailKey(thumbnailMaker.thumbnail(file.content(), file.type())
                .map(thumbnail -> storage.store(thumbnail, AssetFileType.PNG.fileExtension())).orElse(null));
        revision.setCreatedAt(clock.instant());
        asset.setCurrentRevision(gateway.saveRevision(revision));
        gateway.save(asset);
    }

    private int nextRevisionNumber(MapAsset asset) {
        return gateway.revisionsOf(asset.getId()).stream().mapToInt(MapAssetRevision::getNumber).max().orElse(0) + 1;
    }

    private MapAssetRevision visibleRevision(long id, Integer revisionNumber) {
        final MapAsset asset = gateway.findById(id).orElseThrow(() -> new NotFoundException(ENTITY_NAME, id));
        if (!isVisible(asset, ownerProvider.currentUserId())) {
            throw new ForbiddenException("Dieses Asset gehört einem anderen Benutzer.");
        }
        if (revisionNumber != null) {
            return gateway.revision(id, revisionNumber).orElseThrow(() -> new NotFoundException("Revision", revisionNumber));
        }
        if (asset.getCurrentRevision() == null) {
            throw new NotFoundException("Assetdatei", id);
        }
        return asset.getCurrentRevision();
    }

    private MapAsset ownAsset(long id) {
        final MapAsset asset = gateway.findById(id).orElseThrow(() -> new NotFoundException(ENTITY_NAME, id));
        if (asset.isSystemAsset()) {
            throw new ForbiddenException("System-Assets sind nicht änderbar. Lade eine eigene Datei hoch.");
        }
        if (!Objects.equals(asset.getOwnerId(), ownerProvider.currentUserId())) {
            throw new ForbiddenException("Dieses Asset gehört einem anderen Benutzer.");
        }
        return asset;
    }

    private static boolean isVisible(MapAsset asset, long userId) {
        return asset.isSystemAsset() || Objects.equals(asset.getOwnerId(), userId);
    }

    private static MapAssetDTO toDto(MapAsset asset, long userId) {
        final MapAssetRevision revision = asset.getCurrentRevision();
        return new MapAssetDTO(asset.getId(), asset.getLogicalKey(), asset.getName(), asset.getSection(),
                asset.getStyle(), Set.copyOf(asset.getMapTypes()), Set.copyOf(asset.getBiomes()),
                asset.getSizeMinMeters(), asset.getSizeMaxMeters(), asset.getFootprintCellsWide(),
                asset.getFootprintCellsHigh(), asset.getBrushSpacing(), asset.getBuildingFlag(), asset.getSubcategory(),
                revision == null ? null : revision.getFileType(), revision == null ? 0 : revision.getNumber(),
                revision != null && revision.getThumbnailKey() != null,
                !asset.isSystemAsset() && Objects.equals(asset.getOwnerId(), userId));
    }

    static String sha256(byte[] content) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(content));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 fehlt in der JVM", e);
        }
    }

    private record PreparedFile(byte[] content, AssetFileType type, String hash) {
    }
}
