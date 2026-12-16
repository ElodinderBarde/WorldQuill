package ch.Elodin.RealmQuill.slices.npc.adapter.persistence;

import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcFilterRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcSortOrder;

import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

/**
 * Rules of the NPC list filter as database query. An empty filter value matches every NPC.
 * Text filters compare case-insensitively; the search matches parts of the first or last name.
 */
final class NpcSpecifications {

    // The frontend sends this value to search for NPCs without class.
    static final String NO_CLASS = "__NONE__";

    private NpcSpecifications() {
    }

    static Specification<Npc> matching(NpcFilterRequest filter) {
        return (root, query, cb) -> {
            final List<Predicate> predicates = new ArrayList<>();
            addSearch(predicates, root, cb, filter.getSearch());
            addEqualsIgnoreCase(predicates, cb, name(root, "race", "racename"), filter.getRace());
            addClass(predicates, root, cb, filter.getNpcClass());
            addEqualsIgnoreCase(predicates, cb, name(root, "subclass", "subclassname"), filter.getSubclass());
            addEqualsIgnoreCase(predicates, cb, name(root, "clan", "clan"), filter.getClan());
            addEqualsIgnoreCase(predicates, cb, root.get("clan_position"), filter.getClanPosition());
            addPresence(predicates, cb, root.get("picture"), filter.getHasPicture());
            addPresence(predicates, cb, root.get("shop_relations_ID"), filter.getHasShop());
            addSymbol(predicates, root, cb, filter.getSymbol());
            addLocation(predicates, root, cb, filter.getLocationId());
            addCampaign(predicates, root, cb, filter.getCampaignId());
            addEquals(predicates, cb, root.get("fromGenerator"), filter.getFromGenerator());
            addPresence(predicates, cb, root.get("npc_family_ID"), filter.getHasFamily());
            order(root, query, cb, NpcSortOrder.of(filter.getSort()));
            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }

    /**
     * Stable order, so rows do not repeat or go missing between pages. It is set here and not with
     * Spring Data Sort, because Sort reads the underscore in npc_ID as a property path.
     * The count query of a page has a Long result and needs no order.
     */
    private static void order(Root<Npc> root, CriteriaQuery<?> query, CriteriaBuilder cb, NpcSortOrder order) {
        if (query.getResultType() == Long.class || query.getResultType() == long.class) {
            return;
        }
        final Expression<?> id = root.get("npc_ID");
        switch (order) {
            case NEWEST -> query.orderBy(cb.desc(id));
            case FAMILY -> {
                final Expression<?> family = root.join("npc_family_ID", JoinType.LEFT).get("id");
                // NPCs without family last: MySQL sorts NULL first in ascending order.
                query.orderBy(cb.asc(cb.selectCase().when(cb.isNull(family), 1).otherwise(0)), cb.asc(family), cb.asc(id));
            }
            default -> query.orderBy(cb.asc(id));
        }
    }

    private static void addEquals(List<Predicate> predicates, CriteriaBuilder cb, Expression<?> value, Object expected) {
        if (expected != null) {
            predicates.add(cb.equal(value, expected));
        }
    }

    private static void addSearch(List<Predicate> predicates, Root<Npc> root, CriteriaBuilder cb, String search) {
        if (isEmpty(search)) {
            return;
        }
        final String pattern = "%" + search.toLowerCase() + "%";
        predicates.add(cb.or(
                cb.like(cb.lower(name(root, "firstname", "firstname")), pattern),
                cb.like(cb.lower(name(root, "lastname", "lastname")), pattern)));
    }

    private static void addClass(List<Predicate> predicates, Root<Npc> root, CriteriaBuilder cb, String npcClass) {
        if (NO_CLASS.equals(npcClass)) {
            predicates.add(cb.isNull(root.get("npcClass")));
            return;
        }
        addEqualsIgnoreCase(predicates, cb, name(root, "npcClass", "classname"), npcClass);
    }

    private static void addSymbol(List<Predicate> predicates, Root<Npc> root, CriteriaBuilder cb, String symbol) {
        if (!isEmpty(symbol)) {
            predicates.add(cb.equal(cb.upper(root.get("symbol").as(String.class)), symbol.toUpperCase()));
        }
    }

    private static void addLocation(List<Predicate> predicates, Root<Npc> root, CriteriaBuilder cb, Integer locationId) {
        if (locationId != null) {
            // At this place: the NPC lives or stays there, or works in a shop there.
            final Join<?, ?> shop = root.join("shop_relations_ID", JoinType.LEFT).join("shop", JoinType.LEFT);
            predicates.add(cb.or(cb.equal(root.join("location", JoinType.LEFT).get("id"), locationId),
                    cb.equal(shop.join("location", JoinType.LEFT).get("id"), locationId)));
        }
    }

    private static void addCampaign(List<Predicate> predicates, Root<Npc> root, CriteriaBuilder cb, Integer campaignId) {
        if (campaignId != null) {
            predicates.add(cb.equal(root.join("campaign", JoinType.LEFT).get("id"), campaignId));
        }
    }

    private static void addEqualsIgnoreCase(List<Predicate> predicates, CriteriaBuilder cb,
                                            Expression<String> value, String filter) {
        if (!isEmpty(filter)) {
            predicates.add(cb.equal(cb.lower(value), filter.toLowerCase()));
        }
    }

    private static void addPresence(List<Predicate> predicates, CriteriaBuilder cb, Expression<?> value, Boolean expected) {
        if (expected != null) {
            predicates.add(expected ? cb.isNotNull(value) : cb.isNull(value));
        }
    }

    /** Name attribute of an optional relation; a left join keeps NPCs without this relation. */
    private static Expression<String> name(Root<Npc> root, String relation, String attribute) {
        return root.join(relation, JoinType.LEFT).get(attribute);
    }

    private static boolean isEmpty(String text) {
        return text == null || text.isEmpty();
    }
}
