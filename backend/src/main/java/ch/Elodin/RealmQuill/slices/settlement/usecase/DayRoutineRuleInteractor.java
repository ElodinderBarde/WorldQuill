package ch.Elodin.RealmQuill.slices.settlement.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.MapOwnerProvider;
import ch.Elodin.RealmQuill.slices.settlement.entity.DayRoutineRule;
import ch.Elodin.RealmQuill.slices.settlement.entity.DefaultDayRoutines;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.DayRoutineDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.DayRoutineRequest;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.ShopTypeDTO;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * List "Tagesablauf" of the settlement rules: per shop type, when the staff works and when inhabitants come as guests.
 * The code gives a default for every shop type (DefaultDayRoutines); a user changes it with an own rule and returns
 * to the default by removing the own rule. Publishing a map uses these rules for the day routine of its NPCs.
 */
public class DayRoutineRuleInteractor {

    private final DayRoutineRuleGateway gateway;
    private final MapOwnerProvider ownerProvider;
    private final ShopTypeCatalog catalog;
    private final DefaultDayRoutines defaults;

    public DayRoutineRuleInteractor(DayRoutineRuleGateway gateway, MapOwnerProvider ownerProvider, ShopTypeCatalog catalog,
                                    DefaultDayRoutines defaults) {
        this.gateway = gateway;
        this.ownerProvider = ownerProvider;
        this.catalog = catalog;
        this.defaults = defaults;
    }

    /** All shop types, sorted by name, each with its own rule or the default. */
    @Transactional(readOnly = true)
    public List<DayRoutineDTO> list() {
        final Map<Long, DayRoutineRule> own = gateway.findByOwner(ownerProvider.currentUserId());
        return catalog.shopTypes().stream().map(type -> toDto(type, own.get(type.id()))).toList();
    }

    @Transactional
    public DayRoutineDTO save(long shopTypeId, DayRoutineRequest request) {
        final ShopTypeDTO type = shopType(shopTypeId);
        if (request == null || request.guestWeight() == null) {
            throw new IllegalArgumentException("Die Anziehung für Gäste fehlt.");
        }
        final DayRoutineRule rule = new DayRoutineRule(times(request.workTimes()), times(request.guestTimes()), request.guestWeight());
        gateway.save(ownerProvider.currentUserId(), shopTypeId, rule);
        return toDto(type, rule);
    }

    /** Removes the own rule: the default applies again. */
    @Transactional
    public DayRoutineDTO reset(long shopTypeId) {
        final ShopTypeDTO type = shopType(shopTypeId);
        gateway.delete(ownerProvider.currentUserId(), shopTypeId);
        return toDto(type, null);
    }

    /** The rule of every shop type for the current user: own rule or default. */
    @Transactional(readOnly = true)
    public Map<Long, DayRoutineRule> rulesByShopType() {
        final Map<Long, DayRoutineRule> own = gateway.findByOwner(ownerProvider.currentUserId());
        return catalog.shopTypes().stream().collect(Collectors.toMap(ShopTypeDTO::id,
                type -> own.getOrDefault(type.id(), defaults.forShopType(type.name())), (first, second) -> first));
    }

    private ShopTypeDTO shopType(long shopTypeId) {
        return catalog.shopTypes().stream().filter(type -> type.id() == shopTypeId).findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Ladentyp nicht gefunden: " + shopTypeId));
    }

    private DayRoutineDTO toDto(ShopTypeDTO type, DayRoutineRule own) {
        final DayRoutineRule rule = own != null ? own : defaults.forShopType(type.name());
        return new DayRoutineDTO(type.id(), type.name(), sorted(rule.workTimes()), sorted(rule.guestTimes()), rule.guestWeight(),
                own != null);
    }

    private static Set<TimeOfDay> times(List<TimeOfDay> times) {
        return times == null ? Set.of() : times.stream().filter(Objects::nonNull)
                .collect(Collectors.toCollection(() -> EnumSet.noneOf(TimeOfDay.class)));
    }

    // TimeOfDay is declared in the order of the day.
    private static List<TimeOfDay> sorted(Set<TimeOfDay> times) {
        return times.stream().sorted().toList();
    }
}
