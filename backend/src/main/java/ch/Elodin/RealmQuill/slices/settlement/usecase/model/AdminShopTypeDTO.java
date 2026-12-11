package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import java.util.List;

/**
 * Shop type on the admin page. shopCount and ruleCount count the shops and settlement rules of all users that use the
 * type: a used type cannot be deleted.
 */
public record AdminShopTypeDTO(long id, String name, List<Long> positionIds, int shopCount, int ruleCount) {
}
