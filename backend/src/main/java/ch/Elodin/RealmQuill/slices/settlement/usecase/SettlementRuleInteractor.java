package ch.Elodin.RealmQuill.slices.settlement.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.exception.VersionConflictException;
import ch.Elodin.RealmQuill.slices.map.entity.MapType;
import ch.Elodin.RealmQuill.slices.map.usecase.MapOwnerProvider;
import ch.Elodin.RealmQuill.slices.map.usecase.MapPlaceDirectory;
import ch.Elodin.RealmQuill.slices.settlement.entity.ConditionField;
import ch.Elodin.RealmQuill.slices.settlement.entity.PlaceKind;
import ch.Elodin.RealmQuill.slices.settlement.entity.RuleCondition;
import ch.Elodin.RealmQuill.slices.settlement.entity.RuleMode;
import ch.Elodin.RealmQuill.slices.settlement.entity.RuleResolution;
import ch.Elodin.RealmQuill.slices.settlement.entity.SettlementContext;
import ch.Elodin.RealmQuill.slices.settlement.entity.SettlementRule;
import ch.Elodin.RealmQuill.slices.settlement.entity.SettlementRuleResolver;
import ch.Elodin.RealmQuill.slices.settlement.entity.SettlementRuleRules;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.GeneratedNameDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.NameCheckDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.NameRequest;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.OptionDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.PlaceOptionDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.PlanRequest;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.PlannedShopDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.RuleOptionsDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.SettlementPlaceDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.SettlementPlanDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.SettlementRuleDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.SettlementRuleRequest;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.ShopTypeDTO;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.function.Function;
import java.util.random.RandomGenerator;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Rules of the settlement generator: manage the rules, and plan the shops of a place by the rules.
 * Generated names are unique per world; fixed names of rules are exempt; a manual name only gets a hint.
 */
public class SettlementRuleInteractor {

    private static final String ENTITY_NAME = "Regel";
    private static final String PLACE_NAME = "Ortschaft";
    private static final String SHOP_TYPE_NAME = "Ladentyp";
    private static final Map<PlaceKind, String> PLACE_KIND_LABELS =
            Map.of(PlaceKind.CITY, "Stadt", PlaceKind.VILLAGE, "Dorf", PlaceKind.HAMLET, "Weiler", PlaceKind.SITE, "Ort",
                    PlaceKind.BATTLEMAP, "Battlemap");

    private final SettlementRuleGateway gateway;
    private final MapOwnerProvider ownerProvider;
    private final MapPlaceDirectory worldDirectory;
    private final SettlementPlaceDirectory placeDirectory;
    private final ShopTypeCatalog catalog;
    private final ShopNameDirectory nameDirectory;
    private final UniqueNamePicker namePicker;
    private final SettlementRuleResolver resolver;
    private final Clock clock;

    public SettlementRuleInteractor(SettlementRuleGateway gateway, MapOwnerProvider ownerProvider,
                                    MapPlaceDirectory worldDirectory, SettlementPlaceDirectory placeDirectory,
                                    ShopTypeCatalog catalog, ShopNameDirectory nameDirectory,
                                    ShopNameGenerator nameGenerator, Clock clock) {
        this.gateway = gateway;
        this.ownerProvider = ownerProvider;
        this.worldDirectory = worldDirectory;
        this.placeDirectory = placeDirectory;
        this.catalog = catalog;
        this.nameDirectory = nameDirectory;
        this.namePicker = new UniqueNamePicker(nameGenerator);
        this.resolver = new SettlementRuleResolver();
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<SettlementRuleDTO> list() {
        return ownRules().stream()
                .sorted(Comparator.comparingInt(SettlementRule::getPriority).reversed().thenComparing(SettlementRule::getName))
                .map(SettlementRuleInteractor::toDto)
                .toList();
    }

    @Transactional
    public SettlementRuleDTO create(SettlementRuleRequest request) {
        final SettlementRule rule = new SettlementRule();
        rule.setOwnerId(ownerProvider.currentUserId());
        apply(rule, request);
        final Instant now = clock.instant();
        rule.setCreatedAt(now);
        rule.setUpdatedAt(now);
        return toDto(gateway.save(rule));
    }

    @Transactional
    public SettlementRuleDTO update(long id, SettlementRuleRequest request) {
        final SettlementRule rule = ownRule(id);
        if (request.version() == null || !request.version().equals(rule.getVersion())) {
            throw new VersionConflictException(ENTITY_NAME, id, rule.getVersion());
        }
        apply(rule, request);
        rule.setUpdatedAt(clock.instant());
        return toDto(gateway.save(rule));
    }

    @Transactional
    public void delete(long id) {
        gateway.delete(ownRule(id));
    }

    @Transactional(readOnly = true)
    public RuleOptionsDTO options() {
        final List<OptionDTO> worlds = worldDirectory.worlds().stream()
                .map(world -> new OptionDTO(String.valueOf(world.id()), world.name(), null)).toList();
        final List<OptionDTO> factions = placeDirectory.factions().stream()
                .map(faction -> new OptionDTO(String.valueOf(faction.id()), faction.name(), faction.worldId())).toList();
        final List<OptionDTO> kinds = Arrays.stream(PlaceKind.values())
                .map(kind -> new OptionDTO(kind.name(), PLACE_KIND_LABELS.get(kind), null)).toList();
        final List<OptionDTO> mapTypes = Arrays.stream(MapType.values())
                .map(type -> new OptionDTO(type.name(), type.name(), null)).toList();
        final List<PlaceOptionDTO> places = placeDirectory.places().stream()
                .map(place -> new PlaceOptionDTO(String.valueOf(place.id()), place.name(), place.worldId(), place.factionId(),
                        place.kind().name())).toList();
        return new RuleOptionsDTO(worlds, factions, kinds, mapTypes, catalog.shopTypes(), places);
    }

    /** Test run: which shops would the generator create for this place? Saves nothing. */
    @Transactional(readOnly = true)
    public SettlementPlanDTO plan(PlanRequest request) {
        final SettlementPlaceDTO place = placeDirectory.place(request.placeId())
                .orElseThrow(() -> new NotFoundException(PLACE_NAME, request.placeId()));
        final Map<Long, ShopTypeDTO> typesById = shopTypesById();
        final List<SettlementRule> rules = ownRules();
        final SettlementContext context = new SettlementContext(place.worldId(), place.factionId(), place.kind(),
                validMapType(request.mapType()));
        final RuleResolution resolution = resolver.resolve(rules, context, typeName(typesById));

        // Fixed names first: a generated name must never take the name that a rule reserves.
        final Set<String> taken = takenNames(place.worldId(), rules, List.of());
        final RandomGenerator random = request.seed() == null ? new Random() : new Random(request.seed());
        final List<PlannedShopDTO> shops = new ArrayList<>();
        resolution.shops().stream()
                .filter(required -> typesById.containsKey(required.shopTypeId()))
                .sorted(Comparator.comparing(required -> typesById.get(required.shopTypeId()).name()))
                .forEach(required -> {
                    final ShopTypeDTO type = typesById.get(required.shopTypeId());
                    required.fixedNames().forEach(name -> shops.add(new PlannedShopDTO(type.id(), type.name(), name,
                            PlannedShopDTO.NameSource.RULE, required.ruleNames(), type.positionNames())));
                    final int generatedCount = required.minCount() - required.fixedNames().size();
                    Stream.generate(() -> namePicker.pick(type.name(), taken, random)).limit(Math.max(0, generatedCount))
                            .forEach(name -> shops.add(new PlannedShopDTO(type.id(), type.name(), name,
                                    PlannedShopDTO.NameSource.GENERATED, required.ruleNames(), type.positionNames())));
                });
        final List<String> forbidden = resolution.forbiddenTypeIds().stream().map(typeName(typesById)).toList();
        return new SettlementPlanDTO(place, shops, forbidden, resolution.specialNotes(), resolution.appliedRules(),
                resolution.conflicts());
    }

    /** A new generated name that is free in the world and not in excludedNames ("neu würfeln"). */
    @Transactional(readOnly = true)
    public GeneratedNameDTO generateName(NameRequest request) {
        final ShopTypeDTO type = Optional.ofNullable(shopTypesById().get(request.shopTypeId()))
                .orElseThrow(() -> new NotFoundException(SHOP_TYPE_NAME, request.shopTypeId()));
        final List<String> excluded = request.excludedNames() == null ? List.of() : request.excludedNames();
        final Set<String> taken = takenNames(request.worldId(), ownRules(), excluded);
        return new GeneratedNameDTO(namePicker.pick(type.name(), taken, new Random()));
    }

    /** Duplicate check of a name that the user typed. Never refuses: the answer is only a hint. */
    @Transactional(readOnly = true)
    public NameCheckDTO checkName(Long worldId, String name) {
        final String key = ShopNameKey.of(name);
        if (key.isEmpty() || worldId == null) {
            return new NameCheckDTO(false, null);
        }
        final Optional<SettlementRule> reservingRule = ownRules().stream()
                .filter(rule -> rule.isActive() && (rule.getWorldId() == null || rule.getWorldId().equals(worldId)))
                .filter(rule -> rule.getShopRequirements().stream().flatMap(requirement -> requirement.fixedNames().stream())
                        .map(ShopNameKey::of).anyMatch(key::equals))
                .findFirst();
        if (reservingRule.isPresent()) {
            return new NameCheckDTO(false, "Fester Name der Regel «" + reservingRule.get().getName()
                    + "»: in jeder passenden Ortschaft erlaubt.");
        }
        final boolean taken = nameDirectory.shopNames(worldId).stream().map(ShopNameKey::of).anyMatch(key::equals);
        return new NameCheckDTO(taken, taken
                ? "In dieser Welt gibt es schon einen Laden mit diesem Namen. Du kannst ihn trotzdem verwenden."
                : null);
    }

    private void apply(SettlementRule rule, SettlementRuleRequest request) {
        if (request.worldId() != null && worldDirectory.world(request.worldId()).isEmpty()) {
            throw new IllegalArgumentException("Die Welt ist unbekannt.");
        }
        final List<RuleCondition> conditions = SettlementRuleRules.validConditions(request.conditions());
        conditions.stream().filter(condition -> condition.field() == ConditionField.MAP_TYPE)
                .forEach(condition -> validMapType(condition.value()));
        rule.setWorldId(request.worldId());
        rule.setName(SettlementRuleRules.validName(request.name()));
        rule.setActive(request.active() == null || request.active());
        rule.setMode(request.mode() == null ? RuleMode.ADD : request.mode());
        rule.setPriority(SettlementRuleRules.validPriority(request.priority()));
        rule.setConditions(new ArrayList<>(conditions));
        rule.setShopRequirements(new ArrayList<>(
                SettlementRuleRules.validRequirements(request.shopRequirements(), shopTypesById().keySet())));
        rule.setSpecialNote(SettlementRuleRules.validNote(request.specialNote()));
    }

    private static String validMapType(String mapType) {
        if (mapType == null || mapType.isBlank()) {
            return null;
        }
        try {
            return MapType.valueOf(mapType.strip()).name();
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Der Kartentyp ist unbekannt: " + mapType);
        }
    }

    /** Keys of all names that a generated name must avoid: shops of the world, fixed rule names, excluded names. */
    private Set<String> takenNames(Long worldId, List<SettlementRule> rules, List<String> excluded) {
        final Stream<String> worldNames = worldId == null ? Stream.empty() : nameDirectory.shopNames(worldId).stream();
        final Stream<String> ruleNames = rules.stream().flatMap(rule -> rule.getShopRequirements().stream())
                .flatMap(requirement -> requirement.fixedNames().stream());
        return Stream.of(worldNames, ruleNames, excluded.stream()).flatMap(Function.identity())
                .filter(Objects::nonNull).map(ShopNameKey::of)
                .collect(Collectors.toCollection(HashSet::new));
    }

    private Map<Long, ShopTypeDTO> shopTypesById() {
        return catalog.shopTypes().stream().collect(Collectors.toMap(ShopTypeDTO::id, Function.identity()));
    }

    private static Function<Long, String> typeName(Map<Long, ShopTypeDTO> typesById) {
        return id -> Optional.ofNullable(typesById.get(id)).map(ShopTypeDTO::name).orElse(SHOP_TYPE_NAME + " " + id);
    }

    private List<SettlementRule> ownRules() {
        return gateway.findByOwner(ownerProvider.currentUserId());
    }

    private SettlementRule ownRule(long id) {
        return gateway.findById(id)
                .filter(rule -> rule.getOwnerId() == ownerProvider.currentUserId())
                .orElseThrow(() -> new NotFoundException(ENTITY_NAME, id));
    }

    private static SettlementRuleDTO toDto(SettlementRule rule) {
        return new SettlementRuleDTO(rule.getId(), rule.getWorldId(), rule.getName(), rule.isActive(), rule.getMode(),
                rule.getPriority(), List.copyOf(rule.getConditions()), List.copyOf(rule.getShopRequirements()),
                rule.getSpecialNote(), rule.getVersion() == null ? 0 : rule.getVersion(), rule.getUpdatedAt());
    }
}
